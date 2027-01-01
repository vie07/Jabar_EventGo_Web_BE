import { IsEmail, IsString, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @MinLength(3, { message: 'Nama lengkap minimal 3 huruf!' })
  name: string;

  @IsEmail({}, { message: 'Format email tidak valid!' })
  email: string;
}