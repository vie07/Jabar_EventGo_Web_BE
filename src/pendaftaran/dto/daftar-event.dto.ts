import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class DaftarEventDto {
  @Transform(rapikan)
  @IsString()
  @MinLength(3, { message: 'Nama minimal 3 huruf' })
  @MaxLength(100)
  nama: string;

  @Transform(rapikan)
  @IsEmail({}, { message: 'Format email tidak valid' })
  email: string;

  @Transform(rapikan)
  @Matches(/^08\d{8,11}$/, {
    message: 'Nomor HP harus 10-13 digit dan diawali 08',
  })
  noHp: string;

  @Transform(rapikan)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  instansi?: string;
}
