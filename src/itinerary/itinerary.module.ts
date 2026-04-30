import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ItineraryService } from './itinerary.service';
import { ItineraryController } from './itinerary.controller';
import { ItineraryItem, ItineraryItemSchema } from './schemas/itinerary-item.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ItineraryItem.name, schema: ItineraryItemSchema }]),
  ],
  controllers: [ItineraryController],
  providers: [ItineraryService],
  exports: [ItineraryService],
})
export class ItineraryModule {}
