import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Priority, TicketStatus } from './ticket.model.js';

export class TicketEntity {
  @ApiProperty({ example: 7 }) id!: number;
  @ApiProperty({ example: 'Не працює проєктор' }) title!: string;
  @ApiPropertyOptional({ example: 'Немає сигналу HDMI' }) description?: string;
  @ApiProperty({ enum: ['open', 'in_progress', 'resolved', 'closed'], enumName: 'TicketStatus' }) status!: TicketStatus;
  @ApiProperty({ enum: ['low', 'medium', 'high', 'critical'], enumName: 'Priority' }) priority!: Priority;
  @ApiProperty({ example: 1 }) authorId!: number;
  @ApiProperty({ type: Number, nullable: true, example: null }) assigneeId!: number | null;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
  @ApiProperty({ format: 'date-time' }) updatedAt!: string;
  @ApiProperty({ type: [String], example: ['обладнання'] }) tags!: string[];
}
