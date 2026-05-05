const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const password = '123456';
  const hashedPassword = await bcrypt.hash(password, 8);

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { email: 'admin' },
        { email: 'admin@example.com' }
      ]
    }
  });

  for (const user of users) {
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });
    console.log(`Updated password for ${user.email} to ${password}`);
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
