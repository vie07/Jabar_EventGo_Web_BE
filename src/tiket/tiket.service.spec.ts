import { ConflictException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { TiketService } from './tiket.service';

const tiket = {
  kode: 'EVG-001-ABCDEF',
  eventId: 1,
  statusCheckIn: false,
  event: { tanggal: '2099-01-01', jamSelesai: '17:00' },
};

describe('TiketService', () => {
  const prisma = {
    tiket: { findFirst: jest.fn(), findMany: jest.fn(), deleteMany: jest.fn() },
    event: { update: jest.fn(), findMany: jest.fn() },
    $transaction: jest.fn(),
  };
  const service = new TiketService(
    prisma as unknown as PrismaService,
    { get: () => 'kunci-palsu' } as unknown as ConfigService,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.$transaction.mockImplementation((fn: (tx: unknown) => unknown) =>
      fn(prisma),
    );
  });

  it('menolak tiket yang bukan milik user', async () => {
    prisma.tiket.findFirst.mockResolvedValue(null);
    await expect(service.detail(tiket.kode, 'user-2')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('membatalkan tiket dan mengembalikan kuota', async () => {
    prisma.tiket.findFirst.mockResolvedValue(tiket);
    prisma.tiket.deleteMany.mockResolvedValue({ count: 1 });
    await service.batalkan(tiket.kode, 'user-1');
    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { terdaftar: { decrement: 1 } },
    });
  });

  it('menolak pembatalan tiket yang sudah check-in', async () => {
    prisma.tiket.findFirst.mockResolvedValue({ ...tiket, statusCheckIn: true });
    await expect(service.batalkan(tiket.kode, 'user-1')).rejects.toThrow(
      ConflictException,
    );
    expect(prisma.tiket.deleteMany).not.toHaveBeenCalled();
  });

  it('hanya merekomendasikan event yang ada di daftar pilihan', async () => {
    prisma.tiket.findMany.mockResolvedValue([]);
    prisma.event.findMany.mockResolvedValue([
      { id: 2, nama: 'Festival Budaya', kuota: 10, terdaftar: 0, tanggal: '2099-01-01', jamSelesai: '17:00' },
    ]);
    const content = '[{"id":2,"alasan":"Cocok"},{"id":99,"alasan":"Karangan"}]';
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ choices: [{ message: { content } }] }),
    } as Response);

    await expect(service.rekomendasi('user-1')).resolves.toEqual({
      rekomendasi: [{ id: 2, nama: 'Festival Budaya', alasan: 'Cocok' }],
    });
  });

    it('menolak perubahan tiket yang sudah check-in', async () => {
    prisma.tiket.findFirst.mockResolvedValue({ ...tiket, statusCheckIn: true });
    await expect(
      service.ubah(tiket.kode, 'user-1', { noHp: '081234567890', instansi: '' }),
    ).rejects.toThrow(ConflictException);
  });

});