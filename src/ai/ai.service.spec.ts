import { BadGatewayException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AiService } from './ai.service';

function jawabanGroq(isi: object) {
  return {
    ok: true,
    json: async () => ({
      choices: [{ message: { content: JSON.stringify(isi) } }],
    }),
  };
}

describe('AiService', () => {
  let service: AiService;
  let fetchMock: jest.Mock;

  beforeEach(async () => {
    fetchMock = jest.fn();
    global.fetch = fetchMock;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        { provide: ConfigService, useValue: { get: jest.fn() } },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
  });

  it('mengembalikan kategori dan kota', async () => {
    fetchMock.mockResolvedValue(
      jawabanGroq({ kategori: 'Musik', kota: 'Kota Bandung' }),
    );

    await expect(service.cariEvent('konser musik di bandung')).resolves.toEqual(
      { kategori: 'Musik', kota: 'Kota Bandung', luarJabar: false },
    );
  });

  it('mengosongkan kota yang tidak diketik pengguna', async () => {
    fetchMock.mockResolvedValue(
      jawabanGroq({ kategori: 'Budaya', kota: 'Kabupaten Pangandaran' }),
    );

    await expect(service.cariEvent('festival kopi')).resolves.toEqual({
      kategori: 'Budaya',
      kota: '',
      luarJabar: false,
    });
  });

  it('menandai pencarian di luar Jawa Barat', async () => {
    fetchMock.mockResolvedValue(
      jawabanGroq({ kategori: 'Musik', kota: '', luarJabar: true }),
    );

    const hasil = await service.cariEvent('konser musik jawa timur');

    expect(hasil.luarJabar).toBe(true);
  });

  it('melempar BadGatewayException saat Groq gagal', async () => {
    fetchMock.mockResolvedValue({ ok: false });

    await expect(service.cariEvent('konser')).rejects.toThrow(
      BadGatewayException,
    );
  });
});
