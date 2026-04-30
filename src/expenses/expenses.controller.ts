import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ExpensesService } from './expenses.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { FileInterceptor } from '@nestjs/platform-express';
import { UseInterceptors, UploadedFile } from '@nestjs/common';
import { OcrService } from './ocr.service';

@Controller('trips/:tripId/expenses')
@UseGuards(JwtAuthGuard)
export class ExpensesController {
  constructor(
    private readonly expensesService: ExpensesService,
    private readonly ocrService: OcrService
  ) {}

  @Post('scan')
  @UseInterceptors(FileInterceptor('file'))
  async scanReceipt(@UploadedFile() file: Express.Multer.File) {
    return this.ocrService.scanReceipt(file.buffer);
  }

  @Post()
  async create(
    @Param('tripId') tripId: string,
    @Body() createExpenseDto: CreateExpenseDto,
  ) {
    return this.expensesService.create(tripId, createExpenseDto);
  }

  @Get()
  async findAll(@Param('tripId') tripId: string) {
    return this.expensesService.findAllForTrip(tripId);
  }

  @Get('settlements')
  async getSettlements(@Param('tripId') tripId: string) {
    return this.expensesService.getSettlements(tripId);
  }

  @Get('summary')
  async getSummary(@Param('tripId') tripId: string) {
    return this.expensesService.getTripSummary(tripId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.expensesService.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateExpenseDto>,
  ) {
    return this.expensesService.update(id, updateData);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.expensesService.delete(id);
  }

  @Post(':id/members/:userId/toggle-payment')
  async toggleMemberPayment(
    @Param('id') id: string,
    @Param('userId') userId: string,
  ) {
    return this.expensesService.toggleMemberPayment(id, userId);
  }
}
