import type { Currency } from './trip';

export type ExpenseCategory =
  | 'accommodation'
  | 'transport'
  | 'food'
  | 'activities'
  | 'shopping'
  | 'other';

export type SplitType = 'equal' | 'exact' | 'percentage';

export interface IExpense {
  _id: string;
  tripId: string;
  description: string;
  amount: number;
  currency: Currency;
  exchangeRate?: number;
  useRealTimeExchange: boolean;
  paidBy: string;
  splitAmong: string[];
  splitType: SplitType;
  splitDetails?: Record<string, number>;
  category: ExpenseCategory;
  receiptUrl?: string;
  date: Date;
  createdAt: Date;
}

export interface ISettlement {
  from: string;
  to: string;
  amount: number;
  currency: Currency;
}
