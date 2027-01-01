ALTER TABLE "events"
ADD COLUMN "harga" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "ownerId" TEXT;

CREATE INDEX "events_ownerId_idx" ON "events"("ownerId");

ALTER TABLE "events"
ADD CONSTRAINT "events_ownerId_fkey"
FOREIGN KEY ("ownerId") REFERENCES "users"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
