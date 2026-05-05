const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function resetPasswords() {
    try {
        const password = 'admin';
        const hashedPassword = await bcrypt.hash(password, 8);

        // Update admin@example.com
        await prisma.user.upsert({
            where: { email: 'admin@example.com' },
            update: { password: hashedPassword, role: 'admin' },
            create: { email: 'admin@example.com', password: hashedPassword, role: 'admin' }
        });

        // Update admin (username-style)
        await prisma.user.upsert({
            where: { email: 'admin' },
            update: { password: hashedPassword, role: 'admin' },
            create: { email: 'admin', password: hashedPassword, role: 'admin' }
        });

        console.log('Admin passwords reset to: admin');
        console.log('Emails updated: admin@example.com, admin');
    } catch (error) {
        console.error('Error resetting passwords:', error);
    } finally {
        await prisma.$disconnect();
    }
}

resetPasswords();
