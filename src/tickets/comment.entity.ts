import { ApiProperty } from '@nestjs/swagger';

export class CommentEntity {
  @ApiProperty({ example: 12 }) id!: number;
  @ApiProperty({ example: 7 }) ticketId!: number;
  @ApiProperty({ example: 1 }) authorId!: number;
  @ApiProperty({ example: 'Перевірили кабель і відновили з’єднання.' }) text!: string;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
}
