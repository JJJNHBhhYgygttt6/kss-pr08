import { ApiProperty } from '@nestjs/swagger';
import type { Role } from './user.model.js';

export class UserEntity {
  @ApiProperty({ example: 1 }) id!: number;
  @ApiProperty({ example: 'Петренко Андрій Іванович' }) fullName!: string;
  @ApiProperty({ format: 'email', example: 'a.petrenko@college.example.ua' }) email!: string;
  @ApiProperty({ enum: ['student', 'teacher', 'admin'], enumName: 'UserRole' }) role!: Role;
}
