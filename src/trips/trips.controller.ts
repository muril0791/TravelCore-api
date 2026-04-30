import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TripsService } from './trips.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { JoinTripDto } from './dto/join-trip.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('trips')
@UseGuards(JwtAuthGuard)
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Post()
  async create(@Body() createTripDto: CreateTripDto, @Request() req: any) {
    return this.tripsService.create(createTripDto, req.user.sub);
  }

  @Get()
  async findAll(@Request() req: any) {
    return this.tripsService.findAllForUser(req.user.sub);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.tripsService.findById(id);
  }

  @Post('join')
  async join(@Body() joinTripDto: JoinTripDto, @Request() req: any) {
    return this.tripsService.joinByInviteCode(joinTripDto.inviteCode, req.user.sub);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateData: any, @Request() req: any) {
    return this.tripsService.update(id, req.user.sub, updateData);
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Request() req: any) {
    return this.tripsService.delete(id, req.user.sub);
  }

  @Patch(':id/members/:userId/role')
  async updateMemberRole(
    @Param('id') id: string,
    @Param('userId') targetUserId: string,
    @Body('role') newRole: string,
    @Request() req: any,
  ) {
    return this.tripsService.updateMemberRole(id, req.user.sub, targetUserId, newRole);
  }

  @Delete(':id/members/:userId')
  async removeMember(
    @Param('id') id: string,
    @Param('userId') targetUserId: string,
    @Request() req: any,
  ) {
    return this.tripsService.removeMember(id, req.user.sub, targetUserId);
  }
}
