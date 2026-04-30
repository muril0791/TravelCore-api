import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ItineraryItemDocument = HydratedDocument<ItineraryItem>;

@Schema({ timestamps: true })
export class ItineraryItem {
  @Prop({ type: Types.ObjectId, ref: 'Trip', required: true, index: true })
  tripId: Types.ObjectId;

  @Prop({
    required: true,
    enum: ['flight', 'hotel', 'activity', 'transport', 'meal'],
  })
  type: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ required: true })
  startTime: Date;

  @Prop()
  endTime?: Date;

  @Prop({
    type: {
      name: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    required: true,
  })
  location: { name: string; lat: number; lng: number };

  @Prop({ required: true })
  timezone: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Media' }], default: [] })
  attachments: Types.ObjectId[];

  @Prop({
    type: {
      temp: Number,
      description: String,
      icon: String,
    },
  })
  weather?: { temp: number; description: string; icon: string };
}

export const ItineraryItemSchema = SchemaFactory.createForClass(ItineraryItem);
