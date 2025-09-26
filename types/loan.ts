export type Repayment = {
  id: string;
  amount: number;
  date: string;
};

export type Loan = {
  id: string;
  borrower: string;
  date: string;
  amount: number;             // Total loan amount
  startDate: string;          // When the loan started
  monthlyAmount: number;      // Amount expected per month
  termMonths: number;         // Duration in months
  repayments?: Repayment[];   // Array of repayment records
  nextInstallmentDate: string; // Next due date
  maturityDate: string;        // Date when loan should be fully repaid
};

