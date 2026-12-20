// Swagger documentation shape. The rules live in NotificationsService.
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class NotificationResponse {
  @ApiProperty({ enum: ['connection-request', 'connection-answer', 'application-status', 'announcement', 'event-reminder', 'accounts-pending'] })
  kind!: string;

  @ApiProperty({ example: '2026-12-20T12:00:00.000Z' })
  time!: string;

  @ApiProperty({ example: '/connections' })
  href!: string;

  @ApiProperty({ description: 'waits for this user to do something' })
  action!: boolean;

  @ApiPropertyOptional({ nullable: true, type: String })
  name?: string | null;

  @ApiPropertyOptional({ example: 'STUDENT' })
  role?: string;

  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional({ example: 'ACCEPTED' })
  status?: string;

  @ApiPropertyOptional()
  count?: number;

  @ApiPropertyOptional()
  startsAt?: string;

  @ApiPropertyOptional({ nullable: true, type: String })
  message?: string | null;
}
