import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Patch,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { KodeTiketDto } from './dto/kode-tiket.dto';
import { TiketService } from './tiket.service';
import { UbahTiketDto } from './dto/ubah-tiket.dto';

type RequestUser = { user: { id: string } };

@Controller('tiket')
@UseGuards(JwtAuthGuard)
export class TiketController {
  constructor(private readonly tiketService: TiketService) { }

  @Get('saya')
  milikSaya(@Request() req: RequestUser) {
    return this.tiketService.milikSaya(req.user.id);
  }

  @Get(':kode')
  detail(@Param() params: KodeTiketDto, @Request() req: RequestUser) {
    return this.tiketService.detail(params.kode, req.user.id);
  }

  @Patch(':kode')
  ubah(
    @Param() params: KodeTiketDto,
    @Body() body: UbahTiketDto,
    @Request() req: RequestUser,
  ) {
    return this.tiketService.ubah(params.kode, req.user.id, body);
  }

  @Delete(':kode')
  batalkan(@Param() params: KodeTiketDto, @Request() req: RequestUser) {
    return this.tiketService.batalkan(params.kode, req.user.id);
  }

  @Post('rekomendasi')
  @HttpCode(200)
  rekomendasi(@Request() req: RequestUser) {
    return this.tiketService.rekomendasi(req.user.id);
  }
}