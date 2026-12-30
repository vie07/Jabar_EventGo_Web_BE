import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { KodeTiketDto } from './dto/kode-tiket.dto';
import { TiketService } from './tiket.service';

type RequestUser = { user: { id: string } };

@Controller('tiket')
@UseGuards(JwtAuthGuard)
export class TiketController {
  constructor(private readonly tiketService: TiketService) {}

  @Get('saya')
  milikSaya(@Request() req: RequestUser) {
    return this.tiketService.milikSaya(req.user.id);
  }

  @Get(':kode')
  detail(@Param() params: KodeTiketDto, @Request() req: RequestUser) {
    return this.tiketService.detail(params.kode, req.user.id);
  }

  @Delete(':kode')
  batalkan(@Param() params: KodeTiketDto, @Request() req: RequestUser) {
    return this.tiketService.batalkan(params.kode, req.user.id);
  }
  
  @Post(':kode/tips')
  @HttpCode(200)
  tips(@Param() params: KodeTiketDto, @Request() req: RequestUser) {
    return this.tiketService.tips(params.kode, req.user.id);
  }
}