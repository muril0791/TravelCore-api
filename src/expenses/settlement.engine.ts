/**
 * Settlement Engine — "The Liquidation Engine"
 *
 * Implements a greedy debt simplification algorithm (Splitwise-like)
 * that reduces the graph of debts to the minimum number of transactions.
 *
 * Algorithm:
 * 1. Compute net balance for each member (what they paid vs what they owe)
 * 2. Separate into creditors (positive balance) and debtors (negative balance)
 * 3. Sort both lists by absolute value descending
 * 4. Greedily match the largest debtor with the largest creditor
 * 5. Return minimal list of settlements
 */

interface ExpenseInput {
  amount: number;
  paidBy: string;
  splitAmong: string[];
  splitType: string;
  splitDetails?: Record<string, number>;
}

export interface Settlement {
  from: string;
  to: string;
  amount: number;
}

export function computeNetBalances(expenses: ExpenseInput[]): Map<string, number> {
  const balances = new Map<string, number>();

  const addBalance = (userId: string, amount: number) => {
    balances.set(userId, (balances.get(userId) || 0) + amount);
  };

  for (const expense of expenses) {
    // The payer is credited the full amount
    addBalance(expense.paidBy, expense.amount);

    // Each participant is debited their share
    if (expense.splitType === 'equal') {
      const share = expense.amount / expense.splitAmong.length;
      for (const userId of expense.splitAmong) {
        addBalance(userId, -share);
      }
    } else if (expense.splitType === 'exact' && expense.splitDetails) {
      for (const [userId, exactAmount] of Object.entries(expense.splitDetails)) {
        addBalance(userId, -exactAmount);
      }
    } else if (expense.splitType === 'percentage' && expense.splitDetails) {
      for (const [userId, percentage] of Object.entries(expense.splitDetails)) {
        addBalance(userId, -(expense.amount * percentage) / 100);
      }
    }
  }

  return balances;
}

export function simplifyDebts(expenses: ExpenseInput[]): Settlement[] {
  const balances = computeNetBalances(expenses);
  const settlements: Settlement[] = [];

  // Separate into creditors and debtors
  const creditors: { userId: string; amount: number }[] = [];
  const debtors: { userId: string; amount: number }[] = [];

  for (const [userId, balance] of balances) {
    // Use a small epsilon to avoid floating point issues
    if (balance > 0.01) {
      creditors.push({ userId, amount: balance });
    } else if (balance < -0.01) {
      debtors.push({ userId, amount: -balance }); // Store as positive
    }
  }

  // Sort both by amount descending
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  // Greedy matching
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const settleAmount = Math.min(debtor.amount, creditor.amount);

    // Round to 2 decimal places for currency precision
    const roundedAmount = Math.round(settleAmount * 100) / 100;

    if (roundedAmount > 0) {
      settlements.push({
        from: debtor.userId,
        to: creditor.userId,
        amount: roundedAmount,
      });
    }

    debtor.amount -= settleAmount;
    creditor.amount -= settleAmount;

    if (debtor.amount < 0.01) i++;
    if (creditor.amount < 0.01) j++;
  }

  return settlements;
}
