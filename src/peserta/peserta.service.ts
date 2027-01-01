import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

type Pengguna = {
  id: string;
  role: string;
};

@Injectable()
export class PesertaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  // Validasi akses penyelenggara
  private async pastikanAkses(eventId: number, user: Pengguna) {
    if (user.role !== 'penyelenggara') {
      throw new ForbiddenException(
        'Hanya penyelenggara yang bisa mengelola peserta',
      );
    }

    if (!Number.isInteger(eventId) || eventId < 1 || eventId > 2147483647) {
      throw new BadRequestException('ID event tidak valid');
    }

    const pemilikId = this.config
      .get<string>(`PENYELENGGARA_EVENT_${eventId}`)
      ?.trim();

    if (!pemilikId || pemilikId !== user.id) {
      throw new ForbiddenException(
        'Kamu tidak memiliki akses ke event ini',
      );
    }

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true },
    });

    if (!event) {
      throw new NotFoundException('Event tidak ditemukan');
    }
  }

  // Mengambil daftar peserta berdasarkan event
  async getPeserta(eventId: number, user: Pengguna) {
    await this.pastikanAkses(eventId, user);

    return this.prisma.tiket.findMany({
      where: { eventId },
      select: {
        id: true,
        kode: true,
        nama: true,
        email: true,
        noHp: true,
        statusCheckIn: true,
      },
      orderBy: {
        id: 'asc',
      },
    });
  }

  // Memproses check-in peserta
  async checkIn(eventId: number, kode: string, user: Pengguna) {
    await this.pastikanAkses(eventId, user);

    const hasil = await this.prisma.tiket.updateMany({
      where: {
        eventId,
        kode,
        statusCheckIn: false,
      },
      data: {
        statusCheckIn: true,
      },
    });

    if (hasil.count === 0) {
      const tiket = await this.prisma.tiket.findFirst({
        where: { eventId, kode },
        select: { statusCheckIn: true },
      });

      if (!tiket) {
        throw new NotFoundException('Kode tiket tidak ditemukan');
      }

      if (tiket.statusCheckIn) {
        throw new ConflictException('Tiket sudah digunakan');
      }

      throw new ConflictException(
        'Data tiket berubah, silakan coba lagi',
      );
    }

    return {
      message: 'Check-in berhasil',
      kode,
      statusCheckIn: true,
    };
  }
}