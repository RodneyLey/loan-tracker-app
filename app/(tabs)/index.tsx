import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { Button, Card, Text } from "react-native-paper";
import { Loan } from "../../types/loan";

export default function Dashboard() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);


  useEffect(() => {
    fetchLoans();
  }, []);

const fetchLoans = async () => {
  setRefreshing(true);
  try {
    const data = await AsyncStorage.getItem("loans");
    if (data) {
      setLoans(JSON.parse(data));
    } else {
      setLoans([]); // clear if nothing found
    }
  } catch (e) {
    console.error("Error fetching loans:", e);
  } finally {
    setRefreshing(false); // stop the spinner
  }
};


  const totalLoans = loans.reduce((sum, l) => sum + l.amount, 0);
  const totalRepayments = loans.reduce(
    (sum, l) =>
      sum +
      (l.repayments ? l.repayments.reduce((s, r) => s + r.amount, 0) : 0),
    0
  );
  const outstanding = totalLoans - totalRepayments;

  const getRemainingBalance = (loan: Loan) =>
    loan.amount - (loan.repayments?.reduce((s, r) => s + r.amount, 0) || 0);

  const isOverdue = (loan: Loan) => {
    const balance = getRemainingBalance(loan);
    return balance > 0 && new Date() > new Date(loan.nextInstallmentDate);
  };

  return (
    <ScrollView style={styles.container}>
      refreshControl={
    <RefreshControl refreshing={refreshing} onRefresh={fetchLoans} />
     }
      
      <Text style={styles.header}>Loan Tracker Dashboard</Text>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <Card style={[styles.summaryCard, { backgroundColor: "#E6F4FE" }]}>
          <Card.Content>
            <Text style={styles.cardLabel}>Total Loans</Text>
            <Text style={[styles.cardValue, { fontSize: 16 }]}>Ksh {totalLoans}</Text>

          </Card.Content>
        </Card>
        <Card style={[styles.summaryCard, { backgroundColor: "#DFF6DD" }]}>
          <Card.Content>
            <Text style={styles.cardLabel}>Total Repaid</Text>
            <Text style={[styles.cardValue, { fontSize: 16 }]}>ksh {totalRepayments}</Text>
          </Card.Content>
        </Card>
        <Card style={[styles.summaryCard, { backgroundColor: "#FFE6E6" }]}>
          <Card.Content>
            <Text style={styles.cardLabel}>Outstanding</Text>
            <Text style={[styles.cardValue, { fontSize: 16 }]}>ksh {outstanding}</Text>
          </Card.Content>
        </Card>
      </View>

      {/* Quick Actions */}
      <View style={styles.actions}>
        <Button
          mode="contained"
          style={styles.actionButton}
          onPress={() => router.push("/add-loan")}
        >
          Add New Loan
        </Button>
        <Button
          mode="outlined"
          style={styles.actionButton}
          onPress={() => router.push("/repayments")}
        >
          View All Repayments
        </Button>
      </View>

      {/* Recent Loans List */}
      <Text style={styles.subHeader}>Recent Loans</Text>
      {loans.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 20 }}>No loans yet.</Text>
      ) : (
        loans.map((loan) => {
          const balance = getRemainingBalance(loan);
          const overdue = isOverdue(loan);

          return (
            <Card
              key={loan.id}
              style={[styles.loanCard, overdue && { borderLeftWidth: 5, borderLeftColor: "red" }]}
              onPress={() =>
                router.push({ pathname: "/loans/[id]", params: { id: loan.id } })
              }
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
                  <Text>Ksh {balance}</Text>
                  {overdue && <Text style={{ color: "red", fontSize: 12 }}>Overdue</Text>}
                </View>
              </Card.Content>
            </Card>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 24, fontWeight: "bold", marginBottom: 16, textAlign: "center" },
  summaryContainer: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  summaryCard: { flex: 1, marginHorizontal: 4, paddingVertical: 12 },
  cardLabel: { fontSize: 14, color: "#555" },
  cardValue: { fontSize: 20, fontWeight: "bold", marginTop: 4 },
  actions: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  actionButton: { flex: 1, marginHorizontal: 4 },
  subHeader: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  loanCard: { marginBottom: 8, paddingVertical: 8 },
  loanContent: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});
