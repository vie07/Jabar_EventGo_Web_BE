import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // CREATE: Registrasi Akun Baru
  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email sudah terdaftar!');
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const user = await this.prisma.user.create({
      data: {
        name: dto.namaLengkap.trim(),
        email: dto.email.trim(),
        passwordHash,
        role: dto.role,
      },
    });

    return {
      message: 'Registrasi berhasil! Silakan masuk ke akun Anda.',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }

  // LOGIN: Verifikasi Kredensial & Terbitkan JWT
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }

  // READ: Ambil Profil User Aktif
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }
    return user;
  }

  // UPDATE: Edit Profil (Nama & Email)
  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const emailOwner = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (emailOwner && emailOwner.id !== userId) {
      throw new ConflictException('Email sudah digunakan akun lain!');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: dto.name.trim(),
        email: dto.email.trim(),
      },
      select: { id: true, name: true, email: true, role: true },
    });

    return {
      message: 'Profil berhasil diperbarui!',
      user: updatedUser,
    };
  }
}