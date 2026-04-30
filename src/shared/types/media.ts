export interface IMediaMetadata {
  width?: number;
  height?: number;
  exifData?: Record<string, unknown>;
}

export interface IMedia {
  _id: string;
  tripId: string;
  uploadedBy: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  isEssential: boolean;
  metadata?: IMediaMetadata;
  createdAt: Date;
}
