import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { Media, MediaDocument } from './schemas/media.schema';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class MediaService {
  private uploadPath: string;

  constructor(
    @InjectModel(Media.name) private mediaModel: Model<MediaDocument>,
    private configService: ConfigService,
  ) {
    this.uploadPath = this.configService.get<string>('UPLOAD_PATH', './uploads');
  }

  async create(
    tripId: string,
    userId: string,
    file: Express.Multer.File,
    isEssential: boolean = false,
    folder: string = 'Geral',
    location?: { name: string; lat: number; lng: number },
  ): Promise<MediaDocument> {
    const tripUploadDir = path.join(this.uploadPath, tripId);
    if (!fs.existsSync(tripUploadDir)) {
      fs.mkdirSync(tripUploadDir, { recursive: true });
    }

    // Extract basic metadata for images
    let metadata: { width?: number; height?: number } | undefined;
    if (file.mimetype.startsWith('image/')) {
      try {
        const sharp = require('sharp');
        const imageInfo = await sharp(file.buffer || file.path).metadata();
        metadata = { width: imageInfo.width, height: imageInfo.height };
      } catch {
        // Sharp not available or image couldn't be processed — skip metadata
      }
    }

    const media = await this.mediaModel.create({
      tripId,
      uploadedBy: userId,
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      path: file.path,
      isEssential,
      folder,
      location,
      metadata,
    });

    return media;
  }

  async findAllForTrip(tripId: string): Promise<MediaDocument[]> {
    return this.mediaModel
      .find({ tripId })
      .populate('uploadedBy', 'name email avatarUrl')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(mediaId: string): Promise<MediaDocument> {
    const media = await this.mediaModel.findById(mediaId).exec();
    if (!media) {
      throw new NotFoundException('Media not found');
    }
    return media;
  }

  async findEssentialForTrip(tripId: string): Promise<MediaDocument[]> {
    return this.mediaModel
      .find({ tripId, isEssential: true })
      .populate('uploadedBy', 'name email avatarUrl')
      .exec();
  }

  async toggleEssential(mediaId: string): Promise<MediaDocument> {
    const media = await this.mediaModel.findById(mediaId).exec();
    if (!media) {
      throw new NotFoundException('Media not found');
    }
    media.isEssential = !media.isEssential;
    await media.save();
    return media;
  }

  async delete(mediaId: string): Promise<void> {
    const media = await this.mediaModel.findById(mediaId).exec();
    if (!media) {
      throw new NotFoundException('Media not found');
    }

    // Delete file from disk
    try {
      if (fs.existsSync(media.path)) {
        fs.unlinkSync(media.path);
      }
    } catch {
      // File already deleted or inaccessible
    }

    await this.mediaModel.findByIdAndDelete(mediaId).exec();
  }

  getFilePath(media: MediaDocument): string {
    return media.path;
  }
}
