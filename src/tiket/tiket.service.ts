import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TiketService {
  constructor(private readonly prisma: PrismaService) {}

  milikSaya(userId: string) {
    return this.prisma.tiket.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { dibuatPada: 'desc' },
    });
  }
}