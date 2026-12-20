// Swagger documentation shapes. The rules live in ConnectionsService.
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendConnectionDto {
  @ApiProperty({ example: 3, description: 'the alumni profile id, as in /directory/:id' })
  profileId!: number;

  @ApiPropertyOptional({ example: 'Hello! I am a student interested in data analysis.', maxLength: 300 })
  message?: string;
}

export class AnswerConnectionDto {
  @ApiProperty({ enum: ['ACCEPTED', 'DECLINED'], example: 'ACCEPTED' })
  status!: 'ACCEPTED' | 'DECLINED';
}

class ConnectionPersonResponse {
  @ApiProperty({ example: 'ALUMNI' })
  role!: string;

  @ApiProperty({ example: 'Ayşe Yılmaz', nullable: true, type: String })
  fullName!: string | null;

  @ApiProperty({ example: 3, nullable: true, type: Number })
  profileId!: number | null;

  @ApiProperty({ example: null, nullable: true, type: String, description: "the receiver sees the sender's; the sender sees the alumnus's once accepted" })
  email!: string | null;
}

export class ConnectionResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ enum: ['received', 'sent'] })
  direction!: 'received' | 'sent';

  @ApiProperty({ enum: ['PENDING', 'ACCEPTED', 'DECLINED'] })
  status!: string;

  @ApiProperty({ nullable: true, type: String })
  message!: string | null;

  @ApiProperty({ example: '2026-12-20T12:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ nullable: true, type: String })
  respondedAt!: string | null;

  @ApiProperty({ type: ConnectionPersonResponse })
  person!: ConnectionPersonResponse;
}
