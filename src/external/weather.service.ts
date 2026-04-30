import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);
  private readonly apiKey: string;
  private readonly baseUrl = 'https://api.openweathermap.org/data/2.5';

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('OPENWEATHER_API_KEY', '');
  }

  async getWeather(lat: number, lng: number): Promise<{
    temp: number;
    description: string;
    icon: string;
  } | null> {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.current_weather) return null;

      return {
        temp: Math.round(data.current_weather.temperature),
        description: this.getWmoDescription(data.current_weather.weathercode),
        icon: this.getWmoIcon(data.current_weather.weathercode),
      };
    } catch (error) {
      this.logger.error('Failed to fetch weather data', error);
      return null;
    }
  }

  async getForecast(lat: number, lng: number, date: Date): Promise<{
    temp: number;
    description: string;
    icon: string;
  } | null> {
    try {
      const dateStr = date.toISOString().split('T')[0];
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_max,weathercode&start_date=${dateStr}&end_date=${dateStr}&timezone=auto`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.daily || !data.daily.temperature_2m_max) return null;

      return {
        temp: Math.round(data.daily.temperature_2m_max[0]),
        description: this.getWmoDescription(data.daily.weathercode[0]),
        icon: this.getWmoIcon(data.daily.weathercode[0]),
      };
    } catch (error) {
      this.logger.error('Failed to fetch forecast data', error);
      return null;
    }
  }

  private getWmoDescription(code: number): string {
    const codes: Record<number, string> = {
      0: 'Céu Limpo',
      1: 'Principalmente Limpo', 2: 'Parcialmente Nublado', 3: 'Encoberto',
      45: 'Nevoeiro', 48: 'Nevoeiro com Geada',
      51: 'Chuvisco Leve', 53: 'Chuvisco Moderado', 55: 'Chuvisco Denso',
      61: 'Chuva Leve', 63: 'Chuva Moderada', 65: 'Chuva Forte',
      71: 'Neve Leve', 73: 'Neve Moderada', 75: 'Neve Forte',
      80: 'Pancadas de Chuva Leves', 81: 'Pancadas de Chuva Moderadas', 82: 'Pancadas de Chuva Fortes',
      95: 'Trovoada',
    };
    return codes[code] || 'Desconhecido';
  }

  private getWmoIcon(code: number): string {
    // Mapping WMO codes to OpenWeather-style icon codes (approximate)
    if (code === 0) return '01d';
    if (code <= 3) return '02d';
    if (code <= 48) return '50d';
    if (code <= 55) return '09d';
    if (code <= 65) return '10d';
    if (code <= 75) return '13d';
    if (code <= 82) return '09d';
    return '11d';
  }
}
