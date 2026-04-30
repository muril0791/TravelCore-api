import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MediaDocument = HydratedDocument<Media>;

@Schema({ timestamps: true })
export class Media {
  @Prop({ type: Types.ObjectId, ref: 'Trip', required: true, index: true })
  tripId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  uploadedBy: Types.ObjectId;

  @Prop({ required: true })
  filename: string;

  @Prop({ required: true })
  originalName: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  size: number;

  @Prop({ required: true })
  path: string;

  @Prop({ required: true, default: false })
  isEssential: boolean;

  @Prop({ default: 'Geral' })
  folder: string;

  @Prop({
    type: {
      name: String,
      lat: Number,
      lng: Number,
    },
    _id: false,
  })
  location?: { name: string; lat: number; lng: number };

  @Prop({
    type: {
      width: Number,
      height: Number,
      exifData: Object,
    },
  })
  metadata?: { width?: number; height?: number; exifData?: Record<string, unknown> };
}

export const MediaSchema = SchemaFactory.createForClass(Media);
