const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function reset() {
    console.log('Starting database reset...');

    try {
        // Delete in order of dependencies
        await prisma.assignment.deleteMany({});
        console.log('Deleted all assignments');

        await prisma.examResult.deleteMany({});
        console.log('Deleted all exam results');

        await prisma.studyLog.deleteMany({});
        console.log('Deleted all study logs');

        await prisma.quizQuestion.deleteMany({});
        console.log('Deleted all quiz questions');

        await prisma.quiz.deleteMany({});
        console.log('Deleted all quizzes');

        await prisma.order.deleteMany({});
        console.log('Deleted all orders');

        await prisma.lesson.deleteMany({});
        console.log('Deleted all lessons');

        await prisma.user.deleteMany({
            where: {
                NOT: {
                    email: 'admin'
                }
            }
        });
        console.log('Deleted all users (except admin)');

        // Ensure admin user exists with correct password
        const adminEmail = 'admin';
        const adminPassword = 'admin';
        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        const existingAdmin = await prisma.user.findFirst({
            where: { email: adminEmail }
        });

        if (existingAdmin) {
            await prisma.user.update({
                where: { id: existingAdmin.id },
                data: {
                    password: hashedPassword,
                    role: 'admin',
                    full_name: 'System Admin'
                }
            });
            console.log('Updated existing admin account');
        } else {
            await prisma.user.create({
                data: {
                    email: adminEmail,
                    password: hashedPassword,
                    role: 'admin',
                    full_name: 'System Admin'
                }
            });
            console.log('Created new admin account');
        }

        console.log('Database reset successfully!');
    } catch (error) {
        console.error('Error during database reset:', error);
    } finally {
        await prisma.$disconnect();
    }
}

reset();
