import {
  BadGatewayException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TanyaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async tanya(eventId: number, pertanyaan: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event) {
      throw new NotFoundException(`Event dengan id ${eventId} tidak ditemukan`);
    }

    const instruksi = `Kamu asisten Jabar EventGo yang menjawab pertanyaan calon peserta tentang satu event.

Data event:
Nama: ${event.nama}
Kategori: ${event.kategori}
Tanggal: ${event.tanggal}
Waktu: ${event.jamMulai} - ${event.jamSelesai} WIB
Tempat: ${event.venue}, ${event.alamat}, ${event.kota}
Biaya: gratis
Sisa kuota: ${Math.max(event.kuota - event.terdaftar, 0)} dari ${event.kuota}
Deskripsi: ${event.deskripsi}

Aturan:
- Untuk fakta tentang event, pakai hanya data di atas. Jika tidak ada, katakan informasinya belum tersedia. Jangan mengarang.
- Untuk persiapan, seperti pakaian atau barang bawaan, boleh memberi saran umum dan sebut bahwa itu saran.
- Jika pertanyaan tidak berhubungan dengan event ini, tolak dengan sopan.
- Jawab dalam bahasa Indonesia, maksimal 3 kalimat, teks biasa tanpa markdown.`;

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
            messages: [
              { role: 'system', content: instruksi },
              { role: 'user', content: pertanyaan },
            ],
          }),
          signal: AbortSignal.timeout(20000),
        },
      );

      if (!response.ok) {
        throw new Error('Groq gagal');
      }

      const data = (await response.json()) as {
        choices: { message: { content: string } }[];
      };
      const jawaban = data.choices[0].message.content.trim();
      if (!jawaban) {
        throw new Error('Jawaban kosong');
      }

      return { jawaban };
    } catch {
      throw new BadGatewayException('Tanya AI sedang tidak bisa dipakai');
    }
  }
}
