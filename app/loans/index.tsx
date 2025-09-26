import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "react-native-paper";
import { Loan } from "../../types/loan";

export default function LoansList() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchLoans = async () => {
      const data = await AsyncStorage.getItem("loans");
      if (data) setLoans(JSON.parse(data));
    };
    fetchLoans();
  }, []);

  const getRemainingBalance = (loan: Loan) =>
    loan.amount - (loan.repayments?.reduce((sum, r) => sum + r.amount, 0) || 0);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>All Loans</Text>
      {loans.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 20 }}>No loans yet.</Text>
      ) : (
        loans.map((loan) => (
          <Card
            key={loan.id}
            style={styles.loanCard}
            onPress={() => router.push({ pathname: "/loans/[id]", params: { id: loan.id } })}
          >
            <Card.Content style={styles.loanContent}>
              <View style={{ flex: 2 }}>
                <Text numberOfLines={1} ellipsizeMode="tail">
                  {loan.borrower}
                </Text>
                <Text style={{ fontSize: 12, color: "#555" }}>
                  Next Installment: {new Date(loan.nextInstallmentDate).toLocaleDateString()}
                </Text>
              </View>
              <View style={{ flex: 1, alignItems: "flex-end" }}>
                <Text>${getRemainingBalance(loan)}</Text>
              </View>
            </Card.Content>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 16, textAlign: "center" },
  loanCard: { marginBottom: 8, paddingVertical: 8 },
  loanContent: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});
