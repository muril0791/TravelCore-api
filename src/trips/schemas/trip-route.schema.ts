import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TripRouteDocument = HydratedDocument<TripRoute>;

@Schema({ _id: false })
class SubPin {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  lat: number;

  @Prop({ required: true })
  lng: number;

  @Prop({ default: 'poi' })
  type: string;
}

@Schema({ _id: false })
class RouteStop {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  lat: number;

  @Prop({ required: true })
  lng: number;

  @Prop()
  country?: string;

  @Prop()
  city?: string;

  @Prop({ default: '#00F2FF' })
  color: string;

  @Prop({ type: [SubPin], default: [] })
  subPins: SubPin[];
}

@Schema({ timestamps: true })
export class TripRoute {
  @Prop({ type: Types.ObjectId, ref: 'Trip', required: true, index: true })
  tripId: Types.ObjectId;

  @Prop({ type: [RouteStop], default: [] })
  stops: RouteStop[];
}

export const TripRouteSchema = SchemaFactory.createForClass(TripRoute);
