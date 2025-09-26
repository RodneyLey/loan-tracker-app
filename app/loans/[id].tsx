import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { Button, Card, Text, TextInput } from "react-native-paper";
import { Loan } from "../../types/loan";

export default function LoanDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [loan, setLoan] = useState<Loan | null>(null);
  const [repaymentAmount, setRepaymentAmount] = useState("");

  // Fetch loan from storage
  useEffect(() => {
    const fetchLoan = async () => {
      const data = await AsyncStorage.getItem("loans");
      if (data) {
        const loans: Loan[] = JSON.parse(data);
        const found = loans.find((l) => l.id === id);
        setLoan(found || null);
      }
    };
    fetchLoan();
  }, [id]);

  if (!loan) {
    return (
      <View style={styles.container}>
        <Text>No loan found</Text>
        <Button onPress={() => router.back()}>Go Back</Button>
      </View>
    );
  }

  const totalPaid = loan.repayments?.reduce((sum, r) => sum + r.amount, 0) || 0;
  const remainingBalance = loan.amount - totalPaid;
  const monthsPaid = Math.floor(totalPaid / loan.monthlyAmount);

  // Handle adding a repayment
  const handleAddRepayment = async () => {
    const amt = parseFloat(repaymentAmount);
    if (!amt || amt <= 0) {
      Alert.alert("Error", "Enter a valid repayment amount");
      return;
    }

    if (amt > remainingBalance) {
      Alert.alert("Error", `Amount exceeds remaining balance of $${remainingBalance}`);
      return;
    }

    const data = await AsyncStorage.getItem("loans");
    if (!data) return;

    const loans: Loan[] = JSON.parse(data);
    const currentLoan = loans.find((l) => l.id === id);
    if (!currentLoan) return;

    const newRepayment = {
      id: Date.now().toString(),
      amount: amt,
      date: new Date().toISOString(),
    };

    currentLoan.repayments = currentLoan.repayments || [];
    currentLoan.repayments.push(newRepayment);

    // Update next installment date only if loan is not fully paid
    if (remainingBalance - amt > 0) {
      const next = new Date(currentLoan.nextInstallmentDate);
      next.setMonth(next.getMonth() + 1);

      // Prevent exceeding maturity date
      const maturity = new Date(currentLoan.maturityDate);
      currentLoan.nextInstallmentDate = next > maturity ? maturity.toISOString() : next.toISOString();
    }

    await AsyncStorage.setItem("loans", JSON.stringify(loans));
    setLoan({ ...currentLoan });
    setRepaymentAmount("");
    Alert.alert("Success", "Repayment added!");
  };

  return (
    <ScrollView style={styles.container}>
      {/* Loan Info */}
      <Card style={styles.card}>
        <Card.Title title="Loan Details" />
        <Card.Content>
          <Text>Borrower: {loan.borrower}</Text>
          <Text>Total Amount: ${loan.amount}</Text>
          <Text>Monthly Installment: ${loan.monthlyAmount}</Text>
          <Text>Next Installment: {new Date(loan.nextInstallmentDate).toLocaleDateString()}</Text>
          <Text>Maturity Date: {new Date(loan.maturityDate).toLocaleDateString()}</Text>
          <Text>Months Paid: {monthsPaid} / {loan.termMonths}</Text>
          <Text>Remaining Balance: ${remainingBalance}</Text>
          {remainingBalance === 0 && <Text style={{ color: "green", fontWeight: "bold" }}>Loan Fully Paid ✅</Text>}
        </Card.Content>
      </Card>

      {/* Add Repayment */}
      {remainingBalance > 0 && (
        <>
          <TextInput
            label="Repayment Amount"
            value={repaymentAmount}
            onChangeText={setRepaymentAmount}
            keyboardType="numeric"
            mode="outlined"
            style={{ marginVertical: 16 }}
          />
          <Button mode="contained" onPress={handleAddRepayment}>
            Add Repayment
          </Button>
        </>
      )}

      {/* Repayments List */}
      <Card style={[styles.card, { marginTop: 16 }]}>
        <Card.Title title="Repayments" />
        <Card.Content>
          {loan.repayments && loan.repayments.length > 0 ? (
            loan.repayments.map((r) => (
              <View key={r.id} style={styles.repaymentItem}>
                <Text>Amount: ${r.amount}</Text>
                <Text>Date: {new Date(r.date).toLocaleDateString()}</Text>
              </View>
            ))
          ) : (
            <Text>No repayments yet.</Text>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: { marginBottom: 16 },
  repaymentItem: { marginBottom: 8, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: "#eee" },
});
