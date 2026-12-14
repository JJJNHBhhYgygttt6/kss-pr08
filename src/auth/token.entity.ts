import { ApiProperty } from '@nestjs/swagger';

export class TokenEntity {
  @ApiProperty({ format: 'uuid' }) accessToken!: string;
  @ApiProperty({ enum: ['Bearer'], example: 'Bearer' }) tokenType!: 'Bearer';
  @ApiProperty({ example: 3600 }) expiresIn!: number;
  @ApiProperty({
    type: 'object',
    required: ['id', 'fullName', 'email', 'role'],
    properties: {
      id: { type: 'integer', example: 1 },
      fullName: { type: 'string', example: 'Петренко Андрій Іванович' },
      email: { type: 'string', format: 'email' },
      role: { type: 'string', enum: ['student', 'teacher', 'admin'] },
    },
  })
  user!: { id: number; fullName: string; email: string; role: string };
}
