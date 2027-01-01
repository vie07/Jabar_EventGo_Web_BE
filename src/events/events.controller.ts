
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateEventDto } from './dto/create-event.dto';
import { QueryEventDto } from './dto/query-event.dto';
import { EventsService } from './events.service';

type RequestUser = { user: { id: string; role: string } };

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  // endpoint publik
  @Get()
  findAll(@Query() query: QueryEventDto) {
    return this.eventsService.findAll(query);
  }

  // endpoint khusus penyelenggara
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('mine/dashboard')
  dashboard(@Request() req: RequestUser) {
    return this.eventsService.dashboard(req.user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateEventDto, @Request() req: RequestUser) {
    return this.eventsService.create(dto, req.user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateEventDto,
    @Request() req: RequestUser,
  ) {
    return this.eventsService.update(id, dto, req.user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req: RequestUser) {
    return this.eventsService.remove(id, req.user);
  }

  // detail publik
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.eventsService.findOne(id);
  }
}
