import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsIn,
  IsArray,
  IsDateString,
  IsObject,
} from 'class-validator';

export class CreateExpenseDto {
  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber()
  amount: number;

  @IsString()
  @IsIn(['BRL', 'USD', 'EUR', 'GBP', 'ARS', 'CLP'])
  currency: string;

  @IsNumber()
  @IsOptional()
  exchangeRate?: number;

  @IsBoolean()
  useRealTimeExchange: boolean;

  @IsString()
  @IsNotEmpty()
  paidBy: string;

  @IsArray()
  @IsString({ each: true })
  splitAmong: string[];

  @IsString()
  @IsIn(['equal', 'exact', 'percentage'])
  splitType: string;

  @IsObject()
  @IsOptional()
  splitDetails?: Record<string, number>;

  @IsString()
  @IsIn(['accommodation', 'transport', 'food', 'activities', 'shopping', 'other'])
  category: string;

  @IsString()
  @IsOptional()
  receiptUrl?: string;

  @IsDateString()
  date: string;
}
