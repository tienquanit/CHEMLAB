const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Checking for global quizzes...");
  const globalQuizzes = await prisma.quiz.findMany({
    where: { isGlobal: true },
    select: { id: true, title: true, createdBy: true }
  });

  console.log(`Found ${globalQuizzes.length} global quizzes.`);
  globalQuizzes.forEach(q => {
    console.log(` - [${q.id}] ${q.title} (Created by ${q.createdBy})`);
  });

  if (globalQuizzes.length > 0) {
    console.log("\nCleaning up... Setting all to isGlobal: false");
    await prisma.quiz.updateMany({
      where: { isGlobal: true },
      data: { isGlobal: false }
    });
    console.log("Cleanup complete.");
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
