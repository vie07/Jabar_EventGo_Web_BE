require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const fs = require('fs');
const path = require('path');

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const berkas = path.join(__dirname, 'events.json');
  const data = JSON.parse(fs.readFileSync(berkas, 'utf-8'));

  await prisma.event.deleteMany();

  for (const { id, ...event } of data) {
    await prisma.event.create({ data: event });
  }

  console.log(`Berhasil memasukkan ${data.length} event`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
