import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('location')
  async updateLocation(
    @Body() coords: { lat: number; lng: number },
    @Request() req: any,
  ) {
    return this.usersService.updateLocation(req.user.sub, coords.lat, coords.lng);
  }
}
