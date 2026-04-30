import { IsNotEmpty, IsString } from 'class-validator';

export class JoinTripDto {
  @IsString()
  @IsNotEmpty()
  inviteCode: string;
}
