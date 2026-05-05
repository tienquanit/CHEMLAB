const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixNomenclature() {
  console.log('🚀 Starting Database Nomenclature Patch...');
  
  const questions = await prisma.quizQuestion.findMany({
    where: {
      OR: [
        { text: { contains: 'Copper phân' } },
        { options: { contains: 'Copper phân' } },
        { explanation: { contains: 'Copper phân' } },
        { text: { contains: 'Copper vị' } },
        { explanation: { contains: 'oxi' } },
        { options: { contains: 'Bazơ' } }
      ]
    }
  });

  console.log(`🔍 Found ${questions.length} questions to fix.`);

  for (const q of questions) {
    let newText = q.text.replace(/Copper phân/g, 'Đồng phân').replace(/Copper vị/g, 'Đồng vị');
    let newOptions = q.options.replace(/Copper phân/g, 'Đồng phân').replace(/Oxygent bazơ/g, 'Oxide base').replace(/Bazơ/g, 'Base');
    let newExplanation = q.explanation ? q.explanation.replace(/Copper phân/g, 'Đồng phân').replace(/oxi/g, 'Oxygen') : q.explanation;

    await prisma.quizQuestion.update({
      where: { id: q.id },
      data: {
        text: newText,
        options: newOptions,
        explanation: newExplanation
      }
    });
    console.log(`✅ Updated Question ID: ${q.id}`);
  }

  console.log('🎉 Database Patch Complete!');
}

fixNomenclature()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
