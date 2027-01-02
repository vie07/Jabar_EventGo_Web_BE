import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { QueryEventDto } from './dto/query-event.dto';

type Pengguna = { id: string; role: string };

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  // read publik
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
      select: {
        id: true,
        nama: true,
        kategori: true,
        tanggal: true,
        kota: true,
        poster: true,
        kuota: true,
        terdaftar: true,
        deskripsi: true,
        jamMulai: true,
        jamSelesai: true,
        venue: true,
        alamat: true,
      },
      orderBy: { tanggal: 'asc' },
    });
  }

  async findOne(id: number) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      select: {
        id: true,
        nama: true,
        kategori: true,
        tanggal: true,
        kota: true,
        poster: true,
        kuota: true,
        terdaftar: true,
        deskripsi: true,
        jamMulai: true,
        jamSelesai: true,
        venue: true,
        alamat: true,
      },
    });
    if (!event)
      throw new NotFoundException(`Event dengan id ${id} tidak ditemukan`);
    return event;
  }

  // ringkasan dashboard
  async dashboard(user: Pengguna) {
    this.pastikanPenyelenggara(user);
    const events = await this.prisma.event.findMany({
      where: { ownerId: user.id },
      orderBy: [{ tanggal: 'asc' }, { jamMulai: 'asc' }],
    });
    const mendatang = events.filter(
      (event) =>
        new Date(`${event.tanggal}T${event.jamSelesai}:00+07:00`) >= new Date(),
    );
    return {
      ringkasan: {
        jumlahEvent: events.length,
        totalPendaftar: events.reduce(
          (total, event) => total + event.terdaftar,
          0,
        ),
        eventTerdekat: mendatang[0] ?? null,
      },
      events,
    };
  }

  async create(dto: CreateEventDto, user: Pengguna) {
    this.pastikanPenyelenggara(user);
    this.validasiRentangWaktu(dto);
    this.validasiTanggal(dto.tanggal);
    return this.prisma.event.create({
      data: {
        ...dto,
        poster: dto.poster || '',
        ownerId: user.id,
      },
    });
  }

  async update(id: number, dto: CreateEventDto, user: Pengguna) {
    await this.pastikanPemilik(id, user);
    this.validasiRentangWaktu(dto);
    this.validasiTanggal(dto.tanggal);

    const eventSaatIni = await this.prisma.event.findUniqueOrThrow({
      where: { id },
      select: { terdaftar: true },
    });
    if (dto.kuota < eventSaatIni.terdaftar) {
      throw new BadRequestException(
        'Kuota tidak boleh lebih kecil dari jumlah pendaftar saat ini',
      );
    }

    const { poster, ...fields } = dto;
    return this.prisma.event.update({
      where: { id },
      data: { ...fields, ...(poster !== undefined ? { poster } : {}) },
    });
  }

  async remove(id: number, user: Pengguna) {
    await this.pastikanPemilik(id, user);
    const event = await this.prisma.event.findUniqueOrThrow({
      where: { id },
      select: { terdaftar: true },
    });

    if (event.terdaftar > 0) {
      throw new ConflictException(
        'Event sudah memiliki pendaftar. Hapus tidak dapat dilakukan agar data tiket tetap aman.',
      );
    }
    await this.prisma.event.delete({ where: { id } });
    return { message: 'Event berhasil dihapus' };
  }

  private pastikanPenyelenggara(user: Pengguna) {
    if (user.role !== 'penyelenggara') {
      throw new ForbiddenException(
        'Hanya penyelenggara yang bisa mengelola event',
      );
    }
  }

  private async pastikanPemilik(id: number, user: Pengguna) {
    this.pastikanPenyelenggara(user);
    const event = await this.prisma.event.findUnique({
      where: { id },
      select: { id: true, ownerId: true },
    });
    if (!event) throw new NotFoundException('Event tidak ditemukan');
    if (event.ownerId !== user.id) {
      throw new ForbiddenException('Kamu tidak memiliki akses ke event ini');
    }
  }

  private validasiRentangWaktu(dto: CreateEventDto) {
    if (dto.jamSelesai <= dto.jamMulai) {
      throw new BadRequestException('Jam selesai harus setelah jam mulai');
    }
  }

  private validasiTanggal(tanggal: string) {
    const hariIniWib = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    if (tanggal < hariIniWib)
      throw new BadRequestException('Tanggal event tidak boleh sudah lewat');
    const parsed = new Date(`${tanggal}T00:00:00Z`);
    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== tanggal
    ) {
      throw new BadRequestException('Tanggal event tidak valid');
    }
  }
}
