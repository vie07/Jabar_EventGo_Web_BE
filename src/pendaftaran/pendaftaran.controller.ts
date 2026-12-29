import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DaftarEventDto } from './dto/daftar-event.dto';
import { PendaftaranService } from './pendaftaran.service';

@Controller('events')
export class PendaftaranController {
  constructor(private readonly pendaftaranService: PendaftaranService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':id/daftar')
  daftar(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { id: string; role: string } },
    @Body() body: DaftarEventDto,
  ) {
    return this.pendaftaranService.daftar(id, req.user, body);
  }
}
