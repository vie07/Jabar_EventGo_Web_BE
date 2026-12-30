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
    tiket: { findFirst: jest.fn(), deleteMany: jest.fn() },
    event: { update: jest.fn() },
    $transaction: jest.fn(),
  };
  const service = new TiketService(
    prisma as unknown as PrismaService,
    {} as ConfigService,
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
});