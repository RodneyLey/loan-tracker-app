import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet } from "react-native";
import "react-native-get-random-values";
import { Button, Card, TextInput } from "react-native-paper";
import { v4 as uuidv4 } from "uuid";
import { Loan, Repayment } from "../../types/loan";

export default function AddLoanScreen() {
  const router = useRouter();

  const [borrower, setBorrower] = useState("");
  const [amount, setAmount] = useState("");
  const [monthlyAmount, setMonthlyAmount] = useState("");
  const [termMonths, setTermMonths] = useState("");
  const [startDate, setStartDate] = useState("");
  const [alreadyPaid, setAlreadyPaid] = useState(""); // number of installments already paid

  const saveLoan = async () => {
    if (!borrower || !amount || !monthlyAmount || !termMonths || !startDate) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    const amt = parseFloat(amount);
    const monthly = parseFloat(monthlyAmount);
    const term = parseInt(termMonths, 10);
    const paid = parseInt(alreadyPaid || "0", 10);

    // Prepare repayments array for already paid installments
    const repayments: Repayment[] = [];
    const start = new Date(startDate);
    for (let i = 0; i < paid; i++) {
      const payDate = new Date(start);
      payDate.setMonth(payDate.getMonth() + i);
      repayments.push({
        id: uuidv4(),
        amount: monthly,
        date: payDate.toISOString(),
      });
    }

    // Next installment date
    const nextInstallmentDate = new Date(start);
    nextInstallmentDate.setMonth(nextInstallmentDate.getMonth() + paid);

    // Maturity date
    const maturityDate = new Date(start);
    maturityDate.setMonth(maturityDate.getMonth() + term);

    const newLoan: Loan = {
      id: uuidv4(),
      borrower,
      amount: amt,
      monthlyAmount: monthly,
      termMonths: term,
      startDate,
      nextInstallmentDate: nextInstallmentDate.toISOString(),
      maturityDate: maturityDate.toISOString(),
      repayments,
      date: new Date().toISOString(), // Add the required 'date' property
    };

    try {
      const existing = await AsyncStorage.getItem("loans");
      const loans = existing ? JSON.parse(existing) : [];
      loans.push(newLoan);
      await AsyncStorage.setItem("loans", JSON.stringify(loans));

      Alert.alert("Success", "Loan added!");
      router.push("/loans");
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Could not save loan");
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title="Add a Loan" />
        <Card.Content>
          <TextInput
            label="Borrower Name"
            value={borrower}
            onChangeText={setBorrower}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Loan Amount"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Monthly Installment"
            value={monthlyAmount}
            onChangeText={setMonthlyAmount}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Term (Months)"
            value={termMonths}
            onChangeText={setTermMonths}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Start Date (YYYY-MM-DD)"
            value={startDate}
            onChangeText={setStartDate}
            placeholder="2023-09-30"
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Already Paid Installments (Optional)"
            value={alreadyPaid}
            onChangeText={setAlreadyPaid}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
          />
          <Button mode="contained" onPress={saveLoan} style={styles.button}>
            Save Loan
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  card: { padding: 10 },
  input: { marginBottom: 15 },
  button: { marginTop: 10 },
});
