export type Currency = 'BRL' | 'USD' | 'EUR' | 'GBP' | 'ARS' | 'CLP';

export interface ITrip {
  _id: string;
  name: string;
  description?: string;
  coverImageUrl?: string;
  startDate: Date;
  endDate: Date;
  defaultCurrency: Currency;
  members: string[];
  inviteCode: string;
  createdBy: string;
  createdAt: Date;
}
