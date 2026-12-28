import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiService } from './ai.service';
import { CariEventDto } from './dto/cari-event.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @UseGuards(JwtAuthGuard)
  @Post('cari-event')
  @HttpCode(200)
  cariEvent(@Body() body: CariEventDto) {
    return this.aiService.cariEvent(body.kalimat);
  }
}
