import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { WeatherService } from './weather.service';
import { ExchangeService } from './exchange.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('external')
@UseGuards(JwtAuthGuard)
export class ExternalController {
  constructor(
    private readonly weatherService: WeatherService,
    private readonly exchangeService: ExchangeService,
  ) {}

  @Get('weather')
  async getWeather(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
  ) {
    return this.weatherService.getWeather(parseFloat(lat), parseFloat(lng));
  }

  @Get('forecast')
  async getForecast(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
    @Query('date') date: string,
  ) {
    return this.weatherService.getForecast(
      parseFloat(lat),
      parseFloat(lng),
      new Date(date),
    );
  }

  @Get('exchange')
  async getExchangeRate(
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.exchangeService.getRate(from, to);
  }

  @Get('exchange/rates')
  async getAllRates(@Query('base') base: string) {
    return this.exchangeService.getRatesForBase(base);
  }
}
