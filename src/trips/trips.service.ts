import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Trip, TripDocument } from './schemas/trip.schema';
import { CreateTripDto } from './dto/create-trip.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TripsService {
  constructor(@InjectModel(Trip.name) private tripModel: Model<TripDocument>) {}

  private generateInviteCode(): string {
    return uuidv4().substring(0, 6).toUpperCase();
  }

  async create(createTripDto: CreateTripDto, userId: string): Promise<TripDocument> {
    const trip = await this.tripModel.create({
      ...createTripDto,
      inviteCode: this.generateInviteCode(),
      createdBy: userId,
      members: [{ user: userId, role: 'admin' }],
    });
    return trip;
  }

  async findAllForUser(userId: string): Promise<TripDocument[]> {
    return this.tripModel
      .find({ 'members.user': userId })
      .populate('members.user', 'name email avatarUrl')
      .populate('createdBy', 'name email')
      .sort({ startDate: -1 })
      .exec();
  }

  async findById(tripId: string): Promise<TripDocument> {
    const trip = await this.tripModel
      .findById(tripId)
      .populate('members.user', 'name email avatarUrl')
      .populate('createdBy', 'name email')
      .exec();
    if (!trip) {
      throw new NotFoundException('Trip not found');
    }
    return trip;
  }

  async joinByInviteCode(inviteCode: string, userId: string): Promise<TripDocument> {
    const trip = await this.tripModel.findOne({ inviteCode: inviteCode.toUpperCase() }).exec();
    if (!trip) {
      throw new NotFoundException('Invalid invite code');
    }

    const isMember = trip.members.some((m) => m.user.toString() === userId);
    if (isMember) {
      throw new BadRequestException('You are already a member of this trip');
    }

    trip.members.push({ user: userId as any, role: 'member' });
    await trip.save();
    return this.findById(trip._id.toString());
  }

  async update(tripId: string, userId: string, updateData: Partial<CreateTripDto>): Promise<TripDocument> {
    const trip = await this.tripModel.findById(tripId).exec();
    if (!trip) throw new NotFoundException('Trip not found');
    
    const isAdmin = trip.members.some(m => m.user.toString() === userId && m.role === 'admin');
    if (!isAdmin) throw new UnauthorizedException('Only admins can edit this trip');
    
    return this.tripModel
      .findByIdAndUpdate(tripId, updateData, { new: true })
      .populate('members.user', 'name email avatarUrl')
      .exec() as any;
  }

  async delete(tripId: string, userId: string): Promise<void> {
    const trip = await this.tripModel.findById(tripId).exec();
    if (!trip) throw new NotFoundException('Trip not found');
    if (trip.createdBy.toString() !== userId) throw new UnauthorizedException('Only the creator can delete this trip');
    
    await this.tripModel.findByIdAndDelete(tripId).exec();
  }

  async updateMemberRole(tripId: string, adminId: string, targetUserId: string, newRole: string): Promise<TripDocument> {
    const trip = await this.tripModel.findById(tripId).exec();
    if (!trip) throw new NotFoundException('Trip not found');

    const admin = trip.members.find(m => m.user.toString() === adminId);
    if (!admin || admin.role !== 'admin') throw new UnauthorizedException('Not authorized');

    const member = trip.members.find(m => m.user.toString() === targetUserId);
    if (!member) throw new NotFoundException('Member not found');

    member.role = newRole;
    await trip.save();
    return this.findById(tripId);
  }

  async removeMember(tripId: string, adminId: string, targetUserId: string): Promise<TripDocument> {
    const trip = await this.tripModel.findById(tripId).exec();
    if (!trip) throw new NotFoundException('Trip not found');

    const admin = trip.members.find(m => m.user.toString() === adminId);
    if (!admin || admin.role !== 'admin') throw new UnauthorizedException('Not authorized');

    if (trip.createdBy.toString() === targetUserId) throw new BadRequestException('Cannot remove the creator');

    trip.members = trip.members.filter(m => m.user.toString() !== targetUserId);
    await trip.save();
    return this.findById(tripId);
  }
}
