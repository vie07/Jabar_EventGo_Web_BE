import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const daftarKategori = ['Seminar', 'Musik', 'Olahraga', 'Budaya'];
const daftarKota = [
  'Kota Bandung',
  'Kota Bogor',
  'Kota Bekasi',
  'Kabupaten Pangandaran',
];

@Injectable()
export class AiService {
  constructor(private readonly config: ConfigService) {}

  async cariEvent(kalimat: string) {
    const instruksi = `Tentukan kategori dan kota dari kalimat pencarian event.
Kategori yang boleh: ${daftarKategori.join(', ')}.
Kota yang boleh: ${daftarKota.join(', ')}.
Jika tidak disebut, isi string kosong.
Isi luarJabar dengan true hanya jika kalimat menyebut daerah di luar Jawa Barat, selain itu false.
Balas hanya JSON dengan format {"kategori": "", "kota": "", "luarJabar": false}.`;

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
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: instruksi },
              { role: 'user', content: kalimat },
            ],
          }),
        },
      );

      if (!response.ok) {
        throw new Error('Groq gagal');
      }

      const data = (await response.json()) as {
        choices: { message: { content: string } }[];
      };
      const hasil = JSON.parse(data.choices[0].message.content);

      return {
        kategori: daftarKategori.includes(hasil.kategori) ? hasil.kategori : '',
        kota:
          daftarKota.includes(hasil.kota) &&
          kalimat.toLowerCase().includes(hasil.kota.split(' ')[1].toLowerCase())
            ? hasil.kota
            : '',
        luarJabar: hasil.luarJabar === true,
      };
    } catch {
      throw new BadGatewayException('Pencarian AI sedang tidak bisa dipakai');
    }
  }
}
