import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { Card, Text } from "react-native-paper";
import { Loan, Repayment } from "../../types/loan";

type RepaymentWithLoan = Repayment & {
  loanBorrower: string;
  loanAmount: number;
  loanId: string;
  nextInstallmentDate: string;
  monthlyAmount: number;
  maturityDate: string;
};

export default function RepaymentsTab() {
  const [repayments, setRepayments] = useState<RepaymentWithLoan[]>([]);
  const [totalCollected, setTotalCollected] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const fetchRepayments = async () => {
      const data = await AsyncStorage.getItem("loans");
      if (!data) return;

      const loans: Loan[] = JSON.parse(data);
      const allRepayments: RepaymentWithLoan[] = [];

      loans.forEach((loan) => {
        loan.repayments?.forEach((r) => {
          allRepayments.push({
            ...r,
            loanBorrower: loan.borrower,
            loanAmount: loan.amount,
            loanId: loan.id,
            nextInstallmentDate: loan.nextInstallmentDate,
            monthlyAmount: loan.monthlyAmount,
            maturityDate: loan.maturityDate,
          });
        });
      });

      // Sort repayments most recent first
      allRepayments.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      const total = allRepayments.reduce((sum, r) => sum + r.amount, 0);

      setRepayments(allRepayments);
      setTotalCollected(total);
    };

    fetchRepayments();
  }, []);

  const handlePressRepayment = (loanId: string) => {
    router.push({ pathname: "/loans/[id]", params: { id: loanId } });
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.totalCard}>
        <Card.Content>
          <Text style={styles.totalText}>
            Total Repayments Collected:Ksh {totalCollected}
          </Text>
        </Card.Content>
      </Card>

      {repayments.length === 0 ? (
        <Text style={styles.noRepayments}>No repayments found.</Text>
      ) : (
        repayments.map((r) => {
          const loanBalance = r.loanAmount - 
            repayments
              .filter(rep => rep.loanId === r.loanId)
              .reduce((sum, rep) => sum + rep.amount, 0);

          const overdue = new Date() > new Date(r.nextInstallmentDate) && loanBalance > 0;

          return (
            <TouchableOpacity
              key={r.id}
              onPress={() => handlePressRepayment(r.loanId)}
            >
              <Card
                style={[
                  styles.card,
                  overdue ? { borderLeftWidth: 5, borderLeftColor: "red" } : {},
                ]}
              >
                <Card.Content style={styles.content}>
                  <View>
                    <Text>Borrower: {r.loanBorrower}</Text>
                    <Text>Amount Paid:Ksh {r.amount}</Text>
                    <Text>Repayment Date: {new Date(r.date).toLocaleDateString()}</Text>
                  </View>
                  <View>
                    <Text>Loan Balance:Ksh {loanBalance}</Text>
                    <Text>Next Installment: {new Date(r.nextInstallmentDate).toLocaleDateString()}</Text>
                    {overdue && <Text style={styles.overdue}>Overdue</Text>}
                  </View>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  totalCard: { marginBottom: 16, backgroundColor: "#e6f4fe" },
  totalText: { fontWeight: "bold", fontSize: 16, color: "green" },
  noRepayments: { textAlign: "center", marginTop: 20 },
  card: { marginBottom: 12, padding: 8 },
  content: { flexDirection: "row", justifyContent: "space-between" },
  overdue: { color: "red", fontWeight: "bold" },
});
