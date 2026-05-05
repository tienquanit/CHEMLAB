const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Cleaning up inaccurate study logs for users...");
  
  // Find users that are not 'admin'
  const users = await prisma.user.findMany({
    where: { 
      NOT: { email: 'admin' }
    }
  });

  console.log(`Found ${users.length} non-admin users.`);

  for (const user of users) {
    console.log(`Resetting logs for: ${user.email}`);
    // Delete study logs
    const deletedLogs = await prisma.studyLog.deleteMany({
      where: { userId: user.id }
    });
    console.log(` - Deleted ${deletedLogs.count} study logs.`);
    
    // Optional: also delete exam results if they are just test data
    // const deletedResults = await prisma.examResult.deleteMany({
    //   where: { userId: user.id }
    // });
    // console.log(` - Deleted ${deletedResults.count} exam results.`);
  }

  console.log("Cleanup complete.");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
