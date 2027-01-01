import { BadGatewayException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { TanyaService } from './tanya.service';

const event = {
  id: 1,
  nama: 'Festival Kopi Jawa Barat',
  kategori: 'Budaya',
  tanggal: '2027-11-12',
  jamMulai: '09:00',
  jamSelesai: '17:00',
  venue: 'Gedung Sate',
  alamat: 'Jl. Diponegoro No.22',
  kota: 'Kota Bandung',
  kuota: 100,
  terdaftar: 80,
  deskripsi: 'Festival kopi tahunan',
};

function jawabanGroq(isi: string) {
  return {
    ok: true,
    json: async () => ({ choices: [{ message: { content: isi } }] }),
  };
}

describe('TanyaService', () => {
  let service: TanyaService;
  let fetchMock: jest.Mock;
  let prisma: { event: { findUnique: jest.Mock } };

  beforeEach(async () => {
    fetchMock = jest.fn();
    global.fetch = fetchMock;
    prisma = { event: { findUnique: jest.fn().mockResolvedValue(event) } };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TanyaService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: { get: jest.fn() } },
      ],
    }).compile();

    service = module.get<TanyaService>(TanyaService);
  });

  it('mengembalikan jawaban dari AI', async () => {
    fetchMock.mockResolvedValue(jawabanGroq(' Selesai jam 17:00 WIB. '));

    await expect(service.tanya(1, 'Selesai jam berapa?')).resolves.toEqual({
      jawaban: 'Selesai jam 17:00 WIB.',
    });
  });

  it('mengirim data event dan pertanyaan ke AI', async () => {
    fetchMock.mockResolvedValue(jawabanGroq('Masih ada 20.'));

    await service.tanya(1, 'Masih ada kuota?');

    const { messages } = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(messages[0].content).toContain('Festival Kopi Jawa Barat');
    expect(messages[0].content).toContain('Sisa kuota: 20 dari 100');
    expect(messages[1].content).toBe('Masih ada kuota?');
  });

  it('melempar NotFoundException saat event tidak ada', async () => {
    prisma.event.findUnique.mockResolvedValue(null);

    await expect(service.tanya(99, 'Halo?')).rejects.toThrow(NotFoundException);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('melempar BadGatewayException saat Groq gagal', async () => {
    fetchMock.mockResolvedValue({ ok: false });

    await expect(service.tanya(1, 'Halo?')).rejects.toThrow(
      BadGatewayException,
    );
  });
});
