import { Transform } from 'class-transformer';
import { IsString, Matches, MaxLength } from 'class-validator';

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UbahTiketDto {
  @Transform(rapikan)
  @Matches(/^08\d{8,11}$/, {
    message: 'Nomor HP harus 10-13 digit dan diawali 08',
  })
  noHp: string;

  @Transform(rapikan)
  @IsString()
  @MaxLength(100, { message: 'Instansi maksimal 100 karakter' })
  instansi: string;
}