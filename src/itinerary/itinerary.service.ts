import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ItineraryItem, ItineraryItemDocument } from './schemas/itinerary-item.schema';
import { CreateItineraryItemDto } from './dto/create-itinerary-item.dto';

@Injectable()
export class ItineraryService {
  constructor(
    @InjectModel(ItineraryItem.name) private itineraryModel: Model<ItineraryItemDocument>,
  ) {}

  async create(
    tripId: string,
    createDto: CreateItineraryItemDto,
  ): Promise<ItineraryItemDocument> {
    return this.itineraryModel.create({ ...createDto, tripId });
  }

  async findAllForTrip(tripId: string): Promise<ItineraryItemDocument[]> {
    return this.itineraryModel
      .find({ tripId })
      .populate('attachments')
      .sort({ startTime: 1 })
      .exec();
  }

  async findById(itemId: string): Promise<ItineraryItemDocument> {
    const item = await this.itineraryModel
      .findById(itemId)
      .populate('attachments')
      .exec();
    if (!item) {
      throw new NotFoundException('Itinerary item not found');
    }
    return item;
  }

  async update(
    itemId: string,
    updateData: Partial<CreateItineraryItemDto>,
  ): Promise<ItineraryItemDocument> {
    const item = await this.itineraryModel
      .findByIdAndUpdate(itemId, updateData, { new: true })
      .exec();
    if (!item) {
      throw new NotFoundException('Itinerary item not found');
    }
    return item;
  }

  async updateWeather(
    itemId: string,
    weather: { temp: number; description: string; icon: string },
  ): Promise<ItineraryItemDocument> {
    const item = await this.itineraryModel
      .findByIdAndUpdate(itemId, { weather }, { new: true })
      .exec();
    if (!item) {
      throw new NotFoundException('Itinerary item not found');
    }
    return item;
  }

  async delete(itemId: string): Promise<void> {
    const result = await this.itineraryModel.findByIdAndDelete(itemId).exec();
    if (!result) {
      throw new NotFoundException('Itinerary item not found');
    }
  }
}
