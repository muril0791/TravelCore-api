import { Injectable } from '@nestjs/common';
import * as Tesseract from 'tesseract.js';

@Injectable()
export class OcrService {
  async scanReceipt(buffer: Buffer): Promise<any> {
    const { data: { text } } = await Tesseract.recognize(buffer, 'eng+por', {
      logger: m => console.log(m)
    });

    return this.parseReceiptText(text);
  }

  private parseReceiptText(text: string): any {
    const lines = text.split('\n');
    let total_amount = 0;
    let currency = 'BRL';
    let merchant_name = lines[0]?.trim() || 'Unknown Merchant';
    let date = new Date();

    // Regex for amounts (supports 123.45 and 123,45)
    const amountRegex = /(\d{1,3}(?:[.,]\d{3})*[.,]\d{2})/g;
    const foundAmounts = text.match(amountRegex);
    if (foundAmounts) {
      const numericAmounts = foundAmounts.map(a => parseFloat(a.replace(',', '.')));
      total_amount = Math.max(...numericAmounts);
    }

    // Currency detection
    if (text.includes('$') || text.includes('USD')) currency = 'USD';
    else if (text.includes('€') || text.includes('EUR')) currency = 'EUR';
    else if (text.includes('R$') || text.includes('BRL')) currency = 'BRL';

    // Simple categorization
    let category = 'other';
    const lowerText = text.toLowerCase();
    if (lowerText.includes('uber') || lowerText.includes('taxi') || lowerText.includes('99')) category = 'transport';
    else if (lowerText.includes('restaurante') || lowerText.includes('food') || lowerText.includes('mcdonald')) category = 'food';
    else if (lowerText.includes('hotel') || lowerText.includes('airbnb')) category = 'accommodation';

    return {
      total_amount,
      currency,
      merchant_name,
      date,
      category,
      raw_text: text
    };
  }
}
