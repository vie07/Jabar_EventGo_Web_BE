import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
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
}