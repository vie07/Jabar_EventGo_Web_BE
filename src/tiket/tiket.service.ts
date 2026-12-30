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
    ) { }

    milikSaya(userId: string) {
        return this.prisma.tiket.findMany({
            where: { userId },
            include: { event: true },
            orderBy: { dibuatPada: 'desc' },
        });
    }

    // userId dicari supaya tiket orang lain tidak bisa dibuka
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

        // Hapus tiket dan kembalikan kuota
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

    async tips(kode: string, userId: string) {
        const { event } = await this.detail(kode, userId);

        const instruksi = `Beri 3 tips persiapan singkat untuk peserta event berikut.
Jangan mengarang fakta. Bahasa Indonesia, teks biasa tanpa markdown.
Nama: ${event.nama}
Kategori: ${event.kategori}
Waktu: ${event.tanggal}, ${event.jamMulai} - ${event.jamSelesai} WIB
Tempat: ${event.venue}, ${event.kota}
Deskripsi: ${event.deskripsi}`;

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
            return { tips: data.choices[0].message.content.trim() };
        } catch {
            throw new BadGatewayException('Tips AI sedang tidak bisa dipakai');
        }
    }
}