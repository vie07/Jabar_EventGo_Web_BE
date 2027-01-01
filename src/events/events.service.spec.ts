import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { EventsService } from './events.service';

describe('EventsService', () => {
  let service: EventsService;
  let prisma: { event: { findMany: jest.Mock; findUnique: jest.Mock } };

  beforeEach(async () => {
    prisma = { event: { findMany: jest.fn(), findUnique: jest.fn() } };

    const module: TestingModule = await Test.createTestingModule({
      providers: [EventsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<EventsService>(EventsService);
  });

  it('mengembalikan daftar event', async () => {
    prisma.event.findMany.mockResolvedValue([{ id: 1 }]);

    await expect(service.findAll({})).resolves.toEqual([{ id: 1 }]);
  });

  it('meneruskan filter ke database', async () => {
    prisma.event.findMany.mockResolvedValue([]);

    await service.findAll({ cari: 'kopi', kota: 'Kota Bandung' });

    expect(prisma.event.findMany).toHaveBeenCalledWith({
      where: {
        nama: { contains: 'kopi', mode: 'insensitive' },
        kota: 'Kota Bandung',
      },
      select: {
        id: true, nama: true, kategori: true, tanggal: true, kota: true,
        poster: true, harga: true, kuota: true, terdaftar: true,
        deskripsi: true, jamMulai: true, jamSelesai: true, venue: true, alamat: true,
      },
      orderBy: { tanggal: 'asc' },
    });
  });

  it('mengembalikan satu event', async () => {
    prisma.event.findUnique.mockResolvedValue({ id: 1 });

    await expect(service.findOne(1)).resolves.toEqual({ id: 1 });
  });

  it('melempar NotFoundException saat event tidak ada', async () => {
    prisma.event.findUnique.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });
});
