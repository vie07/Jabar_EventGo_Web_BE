import { Module } from '@nestjs/common';
import { PesertaService } from './peserta.service';
import { PesertaController } from './peserta.controller';

@Module({
  providers: [PesertaService],
  controllers: [PesertaController]
})
export class PesertaModule {}
