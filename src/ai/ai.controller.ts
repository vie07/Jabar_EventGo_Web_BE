import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { AiService } from './ai.service';
import { CariEventDto } from './dto/cari-event.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('cari-event')
  @HttpCode(200)
  cariEvent(@Body() body: CariEventDto) {
    return this.aiService.cariEvent(body.kalimat);
  }
}
