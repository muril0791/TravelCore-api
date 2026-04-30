export type ItineraryItemType = 'flight' | 'hotel' | 'activity' | 'transport' | 'meal';

export interface ILocation {
  name: string;
  lat: number;
  lng: number;
}

export interface IWeatherInfo {
  temp: number;
  description: string;
  icon: string;
}

export interface IItineraryItem {
  _id: string;
  tripId: string;
  type: ItineraryItemType;
  title: string;
  description?: string;
  startTime: Date;
  endTime?: Date;
  location: ILocation;
  timezone: string;
  attachments: string[];
  weather?: IWeatherInfo;
  createdAt: Date;
}
