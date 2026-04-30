import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Patch,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
  Res,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import type { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import * as fs from 'fs';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ConfigService } from '@nestjs/config';

@Controller('media')
export class MediaController {
  private uploadPath: string;

  constructor(
    private readonly mediaService: MediaService,
    private readonly configService: ConfigService,
  ) {
    this.uploadPath = this.configService.get<string>('UPLOAD_PATH', './uploads');
  }

  @Post('upload/:tripId')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, _file, cb) => {
          const tripId = req.params.tripId as string;
          const uploadPath = process.env.UPLOAD_PATH || './uploads';
          const dest = path.join(uploadPath, tripId);
          if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
          }
          cb(null, dest);
        },
        filename: (_req, file, cb) => {
          const uniqueName = `${uuidv4()}-${file.originalname}`;
          cb(null, uniqueName);
        },
      }),
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB
      },
    }),
  )
  async upload(
    @Param('tripId') tripId: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
    @Body('isEssential') isEssential?: string,
    @Body('folder') folder?: string,
    @Body('location') locationStr?: string,
  ) {
    let location = undefined;
    if (locationStr) {
      try {
        location = JSON.parse(locationStr);
      } catch {
        // Fallback or ignore
      }
    }

    return this.mediaService.create(
      tripId,
      req.user.sub,
      file,
      isEssential === 'true',
      folder || 'Geral',
      location,
    );
  }

  @Get('trip/:tripId')
  @UseGuards(JwtAuthGuard)
  async findAllForTrip(@Param('tripId') tripId: string) {
    return this.mediaService.findAllForTrip(tripId);
  }

  @Get('trip/:tripId/essential')
  @UseGuards(JwtAuthGuard)
  async findEssential(@Param('tripId') tripId: string) {
    return this.mediaService.findEssentialForTrip(tripId);
  }

  @Get(':id/download')
  async download(@Param('id') id: string, @Res() res: Response) {
    const media = await this.mediaService.findById(id);
    const filePath = this.mediaService.getFilePath(media);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found on disk' });
    }

    res.setHeader('Content-Type', media.mimeType);
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${media.originalName}"`,
    );

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  }

  @Patch(':id/toggle-essential')
  @UseGuards(JwtAuthGuard)
  async toggleEssential(@Param('id') id: string) {
    return this.mediaService.toggleEssential(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string) {
    return this.mediaService.delete(id);
  }
}
