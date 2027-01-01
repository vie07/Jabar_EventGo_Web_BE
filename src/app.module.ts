import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { EventsModule } from './events/events.module';
import { AiModule } from './ai/ai.module';
import { PendaftaranModule } from './pendaftaran/pendaftaran.module'; 
import { TanyaModule } from './tanya/tanya.module';
import { TiketModule } from './tiket/tiket.module';
import { PesertaModule } from './peserta/peserta.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    EventsModule,
    AiModule,
    PendaftaranModule,
    TanyaModule,
    TiketModule,
    PesertaModule,
  ],
})
export class AppModule {}
