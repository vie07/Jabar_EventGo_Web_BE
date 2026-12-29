import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class TanyaEventDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Pertanyaan tidak boleh kosong' })
  @MaxLength(200, { message: 'Pertanyaan maksimal 200 karakter' })
  pertanyaan: string;
}
