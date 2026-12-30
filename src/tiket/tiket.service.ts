import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TiketService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  milikSaya(userId: string) {
    return this.prisma.tiket.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { dibuatPada: 'desc' },
    });
  }

  // userId ikut dicari supaya tiket orang lain tidak bisa dibuka
  async detail(kode: string, userId: string) {
    const tiket = await this.prisma.tiket.findFirst({
      where: { kode, userId },
      include: { event: true },
    });
    if (!tiket) {
      throw new NotFoundException('Tiket tidak ditemukan');
    }
    return tiket;
  }

  async batalkan(kode: string, userId: string) {
    const tiket = await this.detail(kode, userId);

    if (tiket.statusCheckIn) {
      throw new ConflictException('Tiket sudah check-in, tidak bisa dibatalkan');
    }
    const selesai = new Date(
      `${tiket.event.tanggal}T${tiket.event.jamSelesai}:00+07:00`,
    );
    if (selesai < new Date()) {
      throw new BadRequestException('Event sudah lewat');
    }

    // Hapus tiket dan kembalikan kuota: berhasil dua-duanya atau batal
    await this.prisma.$transaction(async (tx) => {
      const hasil = await tx.tiket.deleteMany({
        where: { kode, userId, statusCheckIn: false },
      });
      if (hasil.count === 0) {
        throw new ConflictException('Tiket sudah berubah, muat ulang halaman');
      }
      await tx.event.update({
        where: { id: tiket.eventId },
        data: { terdaftar: { decrement: 1 } },
      });
    });

    return { message: 'Tiket berhasil dibatalkan' };
  }

  // AI memilih dari event yang belum didaftar, berdasarkan tiket yang dimiliki
  async rekomendasi(userId: string) {
    const tiketSaya = await this.milikSaya(userId);
    const sudahDaftar = tiketSaya.map((t) => t.eventId);

    const semuaEvent = await this.prisma.event.findMany({
      where: { id: { notIn: sudahDaftar } },
    });
    const pilihan = semuaEvent.filter(
      (e) =>
        e.terdaftar < e.kuota &&
        new Date(`${e.tanggal}T${e.jamSelesai}:00+07:00`) > new Date(),
    );
    if (pilihan.length === 0) {
      return { rekomendasi: [] };
    }

    const ringkas = (e: { nama: string; kategori: string; kota: string }) =>
      `${e.nama} (${e.kategori}, ${e.kota})`;
    const instruksi = `Pilih maksimal 3 event yang paling cocok untuk peserta ini.
Event yang sudah diikuti: ${tiketSaya.map((t) => ringkas(t.event)).join('; ') || 'belum ada'}
Daftar pilihan:
${pilihan.map((e) => `id ${e.id}: ${ringkas(e)}`).join('\n')}
Balas hanya JSON tanpa markdown: [{"id": 1, "alasan": "satu kalimat bahasa Indonesia"}]`;

    try {
      const response = await fetch(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.config.get<string>('GROQ_API_KEY')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-20b',
            messages: [{ role: 'user', content: instruksi }],
          }),
          signal: AbortSignal.timeout(20000),
        },
      );
      if (!response.ok) throw new Error('Groq gagal');

      const data = (await response.json()) as {
        choices: { message: { content: string } }[];
      };
      const teks = data.choices[0].message.content;
      const jawaban = JSON.parse(
        teks.slice(teks.indexOf('['), teks.lastIndexOf(']') + 1),
      ) as { id: number; alasan: string }[];

      // Hanya id yang benar-benar ada di daftar pilihan yang dipakai
      const rekomendasi = pilihan
        .flatMap((e) => {
          const cocok = jawaban.find((j) => j.id === e.id);
          return cocok ? [{ id: e.id, nama: e.nama, alasan: cocok.alasan }] : [];
        })
        .slice(0, 3);
      return { rekomendasi };
    } catch {
      throw new BadGatewayException('Rekomendasi AI sedang tidak bisa dipakai');
    }
  }
}