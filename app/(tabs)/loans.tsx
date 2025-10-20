import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Button, Card, Text } from "react-native-paper";
import { Loan } from "../../types/loan";


 




export default function LoansScreen() {
    const [loans, setLoans] = useState<Loan[]>([]);
  const router = useRouter();
  const fetchLoans = async () => {
    const data = await AsyncStorage.getItem("loans");
    if (data) setLoans(JSON.parse(data));
    else setLoans([]);
  };

  useFocusEffect(
    useCallback(() => {
      fetchLoans();
    }, [])
  );

  

  return (
    <View style={styles.container}>
      <Text variant="titleLarge" style={styles.title}>
        Loans
      </Text>

      {loans.length === 0 ? (
        <Text>No loans found</Text>
      ) : (
        <ScrollView style={{ flex: 1 }}>
          {loans.map((loan) => (
            <Card key={loan.id} style={styles.card}
              onPress={() => router.push({ pathname: "/loans/[id]", params: { id: loan.id } })}>
              <Card.Title title={loan.borrower} />
              <Card.Content>
                <Text>Amount: Ksh {loan.amount}</Text>
                <Text>Date: {new Date(loan.date).toLocaleDateString()}</Text>
              </Card.Content>
            </Card>
          ))}
        </ScrollView>
      )}

      <Button
        mode="outlined"
        style={styles.clearButton}
        onPress={async () => {
          await AsyncStorage.removeItem("loans");
          setLoans([]);
        }}
      >
        Clear All Loans
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { marginBottom: 20 },
  card: { marginBottom: 15 },
  clearButton: { marginTop: 20 },
});
