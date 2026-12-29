import {
  Body,
  Controller,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TanyaEventDto } from './dto/tanya-event.dto';
import { TanyaService } from './tanya.service';

@Controller('events')
export class TanyaController {
  constructor(private readonly tanyaService: TanyaService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':id/pertanyaan')
  @HttpCode(200)
  tanya(@Param('id', ParseIntPipe) id: number, @Body() body: TanyaEventDto) {
    return this.tanyaService.tanya(id, body.pertanyaan);
  }
}
