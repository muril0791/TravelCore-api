import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ExchangeService {
  private readonly logger = new Logger(ExchangeService.name);
  private readonly apiKey: string;
  private readonly baseUrl = 'https://v6.exchangerate-api.com/v6';

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('EXCHANGE_API_KEY', '');
  }

  async getRate(from: string, to: string): Promise<{
    rate: number;
    from: string;
    to: string;
    lastUpdate: string;
  }> {
    if (!this.apiKey) {
      this.logger.warn('Exchange API key not configured, returning mock rate');
      // Approximate mock rates relative to USD
      const mockRates: Record<string, number> = {
        BRL: 5.0,
        USD: 1.0,
        EUR: 0.92,
        GBP: 0.79,
        ARS: 900,
        CLP: 940,
      };

      const fromRate = mockRates[from] || 1;
      const toRate = mockRates[to] || 1;

      return {
        rate: Math.round((toRate / fromRate) * 10000) / 10000,
        from,
        to,
        lastUpdate: new Date().toISOString(),
      };
    }

    try {
      const url = `${this.baseUrl}/${this.apiKey}/pair/${from}/${to}`;
      const response = await fetch(url);
      const data = await response.json();

      return {
        rate: data.conversion_rate,
        from,
        to,
        lastUpdate: data.time_last_update_utc || new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('Failed to fetch exchange rate', error);
      throw error;
    }
  }

  async getRatesForBase(base: string): Promise<Record<string, number>> {
    if (!this.apiKey) {
      const mockRates: Record<string, number> = {
        BRL: 5.0,
        USD: 1.0,
        EUR: 0.92,
        GBP: 0.79,
        ARS: 900,
        CLP: 940,
      };
      const baseRate = mockRates[base] || 1;
      const result: Record<string, number> = {};
      for (const [currency, rate] of Object.entries(mockRates)) {
        result[currency] = Math.round((rate / baseRate) * 10000) / 10000;
      }
      return result;
    }

    try {
      const url = `${this.baseUrl}/${this.apiKey}/latest/${base}`;
      const response = await fetch(url);
      const data = await response.json();
      return data.conversion_rates;
    } catch (error) {
      this.logger.error('Failed to fetch exchange rates', error);
      throw error;
    }
  }
}
