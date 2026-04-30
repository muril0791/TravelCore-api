import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop()
  avatarUrl?: string;

  @Prop({ type: { lat: Number, lng: Number, updatedAt: Date }, _id: false })
  lastLocation?: { lat: number; lng: number; updatedAt: Date };
}

export const UserSchema = SchemaFactory.createForClass(User);
