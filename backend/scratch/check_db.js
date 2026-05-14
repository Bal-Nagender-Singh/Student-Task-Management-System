const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const domains = await prisma.domain.findMany();
  console.log('Domains in DB:', domains);
  const profiles = await prisma.internProfile.findMany({ select: { technology: true } });
  console.log('Unique technologies in Profiles:', [...new Set(profiles.map(p => p.technology))]);
}

check();
