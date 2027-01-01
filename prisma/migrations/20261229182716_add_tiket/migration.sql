-- CreateTable
CREATE TABLE "tiket" (
    "id" SERIAL NOT NULL,
    "kode" TEXT NOT NULL,
    "eventId" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "noHp" TEXT NOT NULL,
    "instansi" TEXT,
    "statusCheckIn" BOOLEAN NOT NULL DEFAULT false,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tiket_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tiket_kode_key" ON "tiket"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "tiket_eventId_userId_key" ON "tiket"("eventId", "userId");

-- AddForeignKey
ALTER TABLE "tiket" ADD CONSTRAINT "tiket_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tiket" ADD CONSTRAINT "tiket_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
