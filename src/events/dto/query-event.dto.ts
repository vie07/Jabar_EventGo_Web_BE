import { IsIn, IsOptional, IsString } from 'class-validator';

export class QueryEventDto {
  @IsOptional()
  @IsString()
  cari?: string;

  @IsOptional()
  @IsIn(['Seminar', 'Musik', 'Olahraga', 'Budaya'])
  kategori?: string;

  @IsOptional()
  @IsIn(['Kota Bandung', 'Kota Bogor', 'Kota Bekasi', 'Kabupaten Pangandaran'])
  kota?: string;

  @IsOptional()
  @IsString()
  tanggal?: string;
}
