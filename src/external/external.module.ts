import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WeatherService } from './weather.service';
import { ExchangeService } from './exchange.service';
import { ExternalController } from './external.controller';

@Module({
  imports: [ConfigModule],
  controllers: [ExternalController],
  providers: [WeatherService, ExchangeService],
  exports: [WeatherService, ExchangeService],
})
export class ExternalModule {}
