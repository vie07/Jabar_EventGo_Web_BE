-- CreateTable
CREATE TABLE "events" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "tanggal" TEXT NOT NULL,
    "kota" TEXT NOT NULL,
    "poster" TEXT NOT NULL,
    "kuota" INTEGER NOT NULL,
    "terdaftar" INTEGER NOT NULL DEFAULT 0,
    "deskripsi" TEXT NOT NULL,
    "jamMulai" TEXT NOT NULL,
    "jamSelesai" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "alamat" TEXT NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);
