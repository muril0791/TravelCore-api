import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TripRoute, TripRouteDocument } from './schemas/trip-route.schema';

@Injectable()
export class TripRouteService {
  constructor(@InjectModel(TripRoute.name) private routeModel: Model<TripRouteDocument>) {}

  async getRoute(tripId: string): Promise<TripRouteDocument> {
    const route = await this.routeModel.findOne({ tripId }).exec();
    if (!route) {
      return this.routeModel.create({ tripId, stops: [] });
    }
    
    // Auto-fix generic names and normalize coordinates if needed
    let modified = false;
    for (const stop of route.stops) {
      // Normalize longitude if out of range
      if (stop.lng < -180 || stop.lng > 180) {
        stop.lng = ((stop.lng + 180) % 360 + 360) % 360 - 180;
        modified = true;
      }

      if (stop.name.startsWith('Ponto (') || stop.name.startsWith('Localização (')) {
        const name = await this.reverseGeocode(stop.lat, stop.lng, 10);
        if (name && !name.startsWith('Ponto') && !name.startsWith('Localização')) {
          stop.name = name;
          stop.city = name;
          modified = true;
        }
      }
      for (const sp of stop.subPins) {
        if (sp.lng < -180 || sp.lng > 180) {
          sp.lng = ((sp.lng + 180) % 360 + 360) % 360 - 180;
          modified = true;
        }
        if (sp.name.startsWith('Ponto (') || sp.name.startsWith('Localização (')) {
          const name = await this.reverseGeocode(sp.lat, sp.lng, 18);
          if (name && !name.startsWith('Ponto') && !name.startsWith('Localização')) {
            sp.name = name;
            modified = true;
          }
        }
      }
    }
    
    if (modified) {
      route.markModified('stops');
      await route.save();
    }
    return route;
  }

  private async reverseGeocode(lat: number, lng: number, zoom: number): Promise<string | null> {
    console.log(`[Geocoding] Attempting for ${lat}, ${lng} at zoom ${zoom}`);
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=${zoom}&addressdetails=1`;
      const response = await fetch(url, { 
        headers: { 
          'User-Agent': 'TravelCoreOS/1.0 (contact: admin@travelcore.os)',
          'Accept-Language': 'pt-BR,pt;q=0.9'
        } 
      });
      const data = await response.json();
      console.log(`[Geocoding] Result: ${data.display_name}`);
      if (data.address) {
        const a = data.address;
        const name = a.city || a.town || a.village || a.suburb || a.road || a.amenity || data.display_name.split(',')[0];
        console.log(`[Geocoding] Parsed name: ${name}`);
        return name;
      }
      return data.display_name?.split(',')[0] || null;
    } catch (error) {
      console.error('[Geocoding] Failed:', error.message);
      return null;
    }
  }

  async updateRoute(tripId: string, stops: any[]): Promise<TripRouteDocument> {
    let route = await this.routeModel.findOne({ tripId }).exec();
    if (!route) {
      route = new this.routeModel({ tripId });
    }
    route.stops = stops;
    return route.save();
  }

  async addStop(tripId: string, stop: any): Promise<TripRouteDocument> {
    const route = await this.getRoute(tripId);
    route.stops.push(stop);
    return route.save();
  }

  async addSubPin(tripId: string, stopIndex: number, subPin: any): Promise<TripRouteDocument> {
    const route = await this.getRoute(tripId);
    if (!route.stops[stopIndex]) throw new NotFoundException('Stop not found');
    route.stops[stopIndex].subPins.push(subPin);
    return route.save();
  }
}
