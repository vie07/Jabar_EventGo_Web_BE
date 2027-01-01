import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomInt } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { DaftarEventDto } from './dto/daftar-event.dto';

const HURUF_KODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

@Injectable()
export class PendaftaranService {
  constructor(private readonly prisma: PrismaService) {}

  async daftar(
    eventId: number,
    user: { id: string; role: string },
    dto: DaftarEventDto,
  ) {
    if (user.role !== 'peserta') {
      throw new ForbiddenException('Hanya peserta yang bisa mendaftar event');
    }

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event) {
      throw new NotFoundException(`Event dengan id ${eventId} tidak ditemukan`);
    }

    if (event.ownerId === user.id) {
      throw new ForbiddenException('Penyelenggara tidak bisa mendaftar ke event miliknya sendiri');
    }

    if (this.sudahLewat(event)) {
      throw new BadRequestException('Event sudah lewat, pendaftaran ditolak');
    }

    const tiketLama = await this.prisma.tiket.findUnique({
      where: { eventId_userId: { eventId, userId: user.id } },
    });
    if (tiketLama) {
      throw new ConflictException('Kamu sudah terdaftar di event ini');
    }

    try {
      // Tambah jumlah pendaftar dan buat tiket: berhasil dua-duanya atau batal
      const tiket = await this.prisma.$transaction(async (tx) => {
        const kuota = await tx.event.updateMany({
          where: {
            id: eventId,
            terdaftar: { lt: this.prisma.event.fields.kuota },
          },
          data: { terdaftar: { increment: 1 } },
        });
        if (kuota.count === 0) {
          throw new ConflictException('Kuota event sudah penuh');
        }

        return tx.tiket.create({
          data: {
            kode: this.buatKode(eventId),
            eventId,
            userId: user.id,
            nama: dto.nama,
            email: dto.email,
            noHp: dto.noHp,
            instansi: dto.instansi || null,
          },
        });
      });

      return { message: 'Pendaftaran berhasil!', tiket };
    } catch (error) {
      // P2002: ditolak aturan unik database (dua klik di waktu bersamaan)
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Kamu sudah terdaftar di event ini');
      }
      throw error;
    }
  }

  // Pendaftaran milik akun yang login. tiket null berarti belum terdaftar
  async lihat(eventId: number, userId: string) {
    const tiket = await this.prisma.tiket.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    return { tiket };
  }

  // Jam event memakai WIB (+07:00), walaupun server berjalan di zona lain
  private sudahLewat(event: { tanggal: string; jamSelesai: string }) {
    return (
      new Date(`${event.tanggal}T${event.jamSelesai}:00+07:00`) < new Date()
    );
  }

  // Contoh hasil: EVG-001-96RAFH
  private buatKode(eventId: number) {
    let acak = '';
    for (let i = 0; i < 6; i++) {
      acak += HURUF_KODE[randomInt(HURUF_KODE.length)];
    }
    return `EVG-${String(eventId).padStart(3, '0')}-${acak}`;
  }
}
