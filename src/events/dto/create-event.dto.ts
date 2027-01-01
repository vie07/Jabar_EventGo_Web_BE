import { Transform } from 'class-transformer';
import {
  IsInt, IsIn, IsOptional, IsString, Matches, Min, MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateEventDto {
  @Transform(trim) @IsString() @MinLength(5, { message: 'Nama event minimal 5 karakter' })
  nama: string;

  @Transform(trim) @IsString() @MinLength(20, { message: 'Deskripsi minimal 20 karakter' })
  deskripsi: string;

  @IsIn(['Seminar', 'Musik', 'Olahraga', 'Budaya'], { message: 'Kategori tidak valid' })
  kategori: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Tanggal harus berformat YYYY-MM-DD' })
  tanggal: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'Jam mulai tidak valid' })
  jamMulai: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'Jam selesai tidak valid' })
  jamSelesai: string;

  @IsIn(['Kota Bandung', 'Kota Bogor', 'Kota Bekasi', 'Kabupaten Pangandaran'], { message: 'Kota/kabupaten tidak valid' })
  kota: string;

  @Transform(trim) @IsString() @MinLength(2)
  venue: string;

  @Transform(trim) @IsString() @MinLength(5)
  alamat: string;

  @IsInt() @Min(0)
  harga: number;

  @IsInt() @Min(1, { message: 'Kuota harus lebih dari 0' })
  kuota: number;

  @IsOptional() @Transform(trim) @IsString()
  poster?: string;
}
