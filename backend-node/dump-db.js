const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, full_name: true, role: true }
  });
  console.log('USERS:', JSON.stringify(users, null, 2));

  const quizzes = await prisma.quiz.findMany({
    include: { assignments: true }
  });
  console.log('QUIZZES:', JSON.stringify(quizzes, null, 2));

  const assignments = await prisma.assignment.findMany({
    include: { user: true, quiz: true }
  });
  console.log('ASSIGNMENTS:', JSON.stringify(assignments, null, 2));
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
