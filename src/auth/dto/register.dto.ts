import { IsEmail, IsEnum, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(3, { message: 'Nama lengkap minimal 3 huruf!' })
  namaLengkap: string;

  @IsEmail({}, { message: 'Format email tidak valid!' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter!' })
  @MaxLength(72)
  password: string;

  @IsEnum(['peserta', 'penyelenggara'], { message: 'Peran tidak valid!' })
  role: 'peserta' | 'penyelenggara';
}