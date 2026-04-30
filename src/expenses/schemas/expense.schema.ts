import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ExpenseDocument = HydratedDocument<Expense>;

@Schema({ timestamps: true })
export class Expense {
  @Prop({ type: Types.ObjectId, ref: 'Trip', required: true, index: true })
  tripId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true, default: 'BRL' })
  currency: string;

  @Prop()
  exchangeRate?: number;

  @Prop()
  manualExchangeRate?: number;

  @Prop({ required: true, default: false })
  useRealTimeExchange: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  paidBy: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], required: true })
  splitAmong: Types.ObjectId[];

  @Prop({ required: true, default: 'equal', enum: ['equal', 'exact', 'percentage'] })
  splitType: string;

  @Prop({ type: Object })
  splitDetails?: Record<string, number>;

  @Prop({
    required: true,
    default: 'other',
    enum: ['accommodation', 'transport', 'food', 'activities', 'shopping', 'other'],
  })
  category: string;

  @Prop()
  receiptUrl?: string;

  @Prop({ required: true })
  date: Date;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  settledBy: Types.ObjectId[];
}

export const ExpenseSchema = SchemaFactory.createForClass(Expense);
