import { IsNotEmpty, IsString, IsDateString, IsOptional, IsIn } from 'class-validator';

export class CreateTripDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString({ each: true })
  @IsOptional()
  destinations?: string[];

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsString()
  @IsIn(['BRL', 'USD', 'EUR', 'GBP', 'ARS', 'CLP'])
  @IsOptional()
  defaultCurrency?: string;
}
