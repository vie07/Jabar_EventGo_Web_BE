import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';

export class KodeTiketDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @Matches(/^EVG-\d{3,}-[A-Z0-9]{6}$/, {
    message: 'Format kode tiket tidak valid',
  })
  kode: string;
}