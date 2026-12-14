import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProblemDetailsEntity {
  @ApiProperty({ example: 'about:blank' }) type!: string;
  @ApiProperty({ example: 'Некоректний запит' }) title!: string;
  @ApiProperty({ example: 422 }) status!: number;
  @ApiPropertyOptional() detail?: string;
  @ApiProperty({ example: '/api/v1/tickets' }) instance!: string;
  @ApiPropertyOptional() requestId?: string;
  @ApiPropertyOptional({ type: 'array', items: { type: 'object' } }) errors?: Array<{ field: string; message: string }>;
  @ApiPropertyOptional({ type: [String] }) allowed?: string[];
}
