import { Module } from '@nestjs/common';
import { TanyaController } from './tanya.controller';
import { TanyaService } from './tanya.service';

@Module({
  controllers: [TanyaController],
  providers: [TanyaService],
})
export class TanyaModule {}
