import { Controller, Get, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { TripRouteService } from './trip-route.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('trips/:tripId/route')
@UseGuards(JwtAuthGuard)
export class TripRouteController {
  constructor(private readonly routeService: TripRouteService) {}

  @Get()
  async getRoute(@Param('tripId') tripId: string) {
    return this.routeService.getRoute(tripId);
  }

  @Post()
  async updateRoute(@Param('tripId') tripId: string, @Body('stops') stops: any[]) {
    return this.routeService.updateRoute(tripId, stops);
  }

  @Post('stops')
  async addStop(@Param('tripId') tripId: string, @Body() stop: any) {
    return this.routeService.addStop(tripId, stop);
  }

  @Post('stops/:index/sub-pins')
  async addSubPin(
    @Param('tripId') tripId: string,
    @Param('index') index: number,
    @Body() subPin: any
  ) {
    return this.routeService.addSubPin(tripId, index, subPin);
  }
}
