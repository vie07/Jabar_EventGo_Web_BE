import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DaftarEventDto } from './dto/daftar-event.dto';
import { PendaftaranService } from './pendaftaran.service';

type RequestUser = { user: { id: string; role: string } };

@Controller('events')
@UseGuards(JwtAuthGuard)
export class PendaftaranController {
  constructor(private readonly pendaftaranService: PendaftaranService) {}

  @Post(':id/pendaftaran')
  daftar(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: RequestUser,
    @Body() body: DaftarEventDto,
  ) {
    return this.pendaftaranService.daftar(id, req.user, body);
  }

  @Get(':id/pendaftaran')
  lihat(@Param('id', ParseIntPipe) id: number, @Request() req: RequestUser) {
    return this.pendaftaranService.lihat(id, req.user.id);
  }
}
