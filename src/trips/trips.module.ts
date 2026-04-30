import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TripsService } from './trips.service';
import { TripRouteService } from './trip-route.service';
import { TripsController } from './trips.controller';
import { TripRouteController } from './trip-route.controller';
import { Trip, TripSchema } from './schemas/trip.schema';
import { TripRoute, TripRouteSchema } from './schemas/trip-route.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Trip.name, schema: TripSchema },
      { name: TripRoute.name, schema: TripRouteSchema }
    ])
  ],
  controllers: [TripsController, TripRouteController],
  providers: [TripsService, TripRouteService],
  exports: [TripsService, TripRouteService],
})
export class TripsModule {}
