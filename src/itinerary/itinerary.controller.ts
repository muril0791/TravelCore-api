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
import { ItineraryService } from './itinerary.service';
import { CreateItineraryItemDto } from './dto/create-itinerary-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('trips/:tripId/itinerary')
@UseGuards(JwtAuthGuard)
export class ItineraryController {
  constructor(private readonly itineraryService: ItineraryService) {}

  @Post()
  async create(
    @Param('tripId') tripId: string,
    @Body() createDto: CreateItineraryItemDto,
  ) {
    return this.itineraryService.create(tripId, createDto);
  }

  @Get()
  async findAll(@Param('tripId') tripId: string) {
    return this.itineraryService.findAllForTrip(tripId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.itineraryService.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateItineraryItemDto>,
  ) {
    return this.itineraryService.update(id, updateData);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.itineraryService.delete(id);
  }
}
