import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Expense, ExpenseDocument } from './schemas/expense.schema';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { simplifyDebts, Settlement } from './settlement.engine';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
  ) {}

  async create(tripId: string, createExpenseDto: CreateExpenseDto): Promise<ExpenseDocument> {
    return this.expenseModel.create({
      ...createExpenseDto,
      tripId,
    });
  }

  async findAllForTrip(tripId: string): Promise<ExpenseDocument[]> {
    return this.expenseModel
      .find({ tripId })
      .populate('paidBy', 'name email avatarUrl')
      .populate('splitAmong', 'name email avatarUrl')
      .sort({ date: -1 })
      .exec();
  }

  async findById(expenseId: string): Promise<ExpenseDocument> {
    const expense = await this.expenseModel
      .findById(expenseId)
      .populate('paidBy', 'name email avatarUrl')
      .populate('splitAmong', 'name email avatarUrl')
      .exec();
    if (!expense) {
      throw new NotFoundException('Expense not found');
    }
    return expense;
  }

  async update(
    expenseId: string,
    updateData: Partial<CreateExpenseDto>,
  ): Promise<ExpenseDocument> {
    const expense = await this.expenseModel
      .findByIdAndUpdate(expenseId, updateData, { new: true })
      .exec();
    if (!expense) {
      throw new NotFoundException('Expense not found');
    }
    return expense;
  }

  async delete(expenseId: string): Promise<void> {
    const result = await this.expenseModel.findByIdAndDelete(expenseId).exec();
    if (!result) {
      throw new NotFoundException('Expense not found');
    }
  }

  async getSettlements(tripId: string): Promise<Settlement[]> {
    const expenses = await this.expenseModel.find({ tripId }).exec();

    const expenseInputs = expenses.map((e) => ({
      amount: this.getEffectiveAmount(e),
      paidBy: e.paidBy.toString(),
      splitAmong: e.splitAmong
        .map((s) => s.toString())
        .filter((id) => !e.settledBy?.some((sId) => sId.toString() === id)),
      splitType: e.splitType,
      splitDetails: e.splitDetails,
    }));

    return simplifyDebts(expenseInputs);
  }

  async toggleMemberPayment(expenseId: string, userId: string): Promise<ExpenseDocument> {
    const expense = await this.expenseModel.findById(expenseId).exec();
    if (!expense) throw new NotFoundException('Expense not found');

    const settledBy = (expense as any).settledBy || [];
    const index = settledBy.findIndex((id: any) => id.toString() === userId);

    if (index > -1) {
      settledBy.splice(index, 1);
    } else {
      settledBy.push(userId);
    }

    expense.set('settledBy', settledBy);
    return expense.save();
  }

  private getEffectiveAmount(e: Expense): number {
    if (e.currency === 'BRL') return e.amount;
    const rate = e.manualExchangeRate || e.exchangeRate || 1;
    return e.amount * rate;
  }

  async getTripSummary(tripId: string) {
    const expenses = await this.expenseModel.find({ tripId }).exec();
    const total = expenses.reduce((sum, e) => sum + this.getEffectiveAmount(e), 0);
    const byCategory = expenses.reduce(
      (acc, e) => {
        const amount = this.getEffectiveAmount(e);
        acc[e.category] = (acc[e.category] || 0) + amount;
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      totalExpenses: Math.round(total * 100) / 100,
      count: expenses.length,
      byCategory,
    };
  }
}
