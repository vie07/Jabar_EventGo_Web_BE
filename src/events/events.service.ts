import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QueryEventDto } from './dto/query-event.dto';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: QueryEventDto) {
    return this.prisma.event.findMany({
      where: {
        nama: query.cari
          ? { contains: query.cari, mode: 'insensitive' }
          : undefined,
        kategori: query.kategori,
        kota: query.kota,
        tanggal: query.tanggal,
      },
      orderBy: { tanggal: 'asc' },
    });
  }

  async findOne(id: number) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundException(`Event dengan id ${id} tidak ditemukan`);
    }
    return event;
  }
}
