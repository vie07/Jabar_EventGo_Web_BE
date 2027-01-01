import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { KodeTiketDto } from '../tiket/dto/kode-tiket.dto';
import { PesertaService } from './peserta.service';

type RequestUser = {
  user: {
    id: string;
    role: string;
  };
};

@Controller('peserta')
@UseGuards(JwtAuthGuard)
export class PesertaController {
  constructor(private readonly pesertaService: PesertaService) {}

  // Mengambil daftar peserta berdasarkan event
  @Get(':eventId')
  getPeserta(
    @Param('eventId', ParseIntPipe) eventId: number,
    @Request() req: RequestUser,
  ) {
    return this.pesertaService.getPeserta(eventId, req.user);
  }

  // Memproses check-in peserta
  @Post(':eventId/check-in')
  @HttpCode(HttpStatus.OK)
  checkIn(
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body() body: KodeTiketDto,
    @Request() req: RequestUser,
  ) {
    return this.pesertaService.checkIn(
      eventId,
      body.kode,
      req.user,
    );
  }
}