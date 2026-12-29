import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { PendaftaranService } from './pendaftaran.service';

const peserta = { id: 'user-1', role: 'peserta' };
const form = {
  nama: 'Siti Aminah',
  email: 'siti@example.com',
  noHp: '081234567890',
};
const event = { id: 1, tanggal: '2099-01-01', jamSelesai: '17:00' };

describe('PendaftaranService', () => {
  let service: PendaftaranService;
  let prisma: {
    event: {
      findUnique: jest.Mock;
      updateMany: jest.Mock;
      fields: object;
    };
    tiket: {
      findUnique: jest.Mock;
      create: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      event: {
        findUnique: jest.fn().mockResolvedValue(event),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        fields: { kuota: 'kuota' },
      },
      tiket: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockImplementation(({ data }) => data),
      },
      $transaction: jest.fn().mockImplementation((isi) => isi(prisma)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PendaftaranService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<PendaftaranService>(PendaftaranService);
  });

  it('membuat tiket dan menambah jumlah pendaftar', async () => {
    const hasil = await service.daftar(1, peserta, form);

    expect(hasil.tiket.kode).toMatch(/^EVG-001-[A-Z0-9]{6}$/);
    expect(hasil.tiket.userId).toBe('user-1');
    expect(prisma.event.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: { terdaftar: { increment: 1 } } }),
    );
  });

  it('menolak penyelenggara', async () => {
    await expect(
      service.daftar(1, { id: 'user-2', role: 'penyelenggara' }, form),
    ).rejects.toThrow(ForbiddenException);
  });

  it('menolak event yang tidak ada', async () => {
    prisma.event.findUnique.mockResolvedValue(null);

    await expect(service.daftar(99, peserta, form)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('menolak event yang sudah lewat', async () => {
    prisma.event.findUnique.mockResolvedValue({
      ...event,
      tanggal: '2020-01-01',
    });

    await expect(service.daftar(1, peserta, form)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('menolak pendaftaran ganda', async () => {
    prisma.tiket.findUnique.mockResolvedValue({ id: 1 });

    await expect(service.daftar(1, peserta, form)).rejects.toThrow(
      ConflictException,
    );
    expect(prisma.tiket.create).not.toHaveBeenCalled();
  });

  it('menolak saat kuota penuh', async () => {
    prisma.event.updateMany.mockResolvedValue({ count: 0 });

    await expect(service.daftar(1, peserta, form)).rejects.toThrow(
      'Kuota event sudah penuh',
    );
    expect(prisma.tiket.create).not.toHaveBeenCalled();
  });

  it('mengembalikan tiket milik akun yang login', async () => {
    prisma.tiket.findUnique.mockResolvedValue({ kode: 'EVG-001-ABC234' });

    await expect(service.lihat(1, 'user-1')).resolves.toEqual({
      tiket: { kode: 'EVG-001-ABC234' },
    });
    expect(prisma.tiket.findUnique).toHaveBeenCalledWith({
      where: { eventId_userId: { eventId: 1, userId: 'user-1' } },
    });
  });

  it('mengembalikan null saat belum terdaftar', async () => {
    await expect(service.lihat(1, 'user-1')).resolves.toEqual({ tiket: null });
  });
});
