require('dotenv').config();
const { randomBytes } = require('node:crypto');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createAdmin() {
    const login = process.argv[2] || 'admin';
    if (!/^[a-zA-Z0-9_-]{3,20}$/.test(login)) throw new Error('Invalid login');
    const password = randomBytes(18).toString('base64url');
    await prisma.user.create({
        data: { login, email: login + '@hydra.invalid', role: 'ADMIN',
            password: await bcrypt.hash(password, 12) }
    });
    console.log('Логин:', login);
    console.log('Сохраните пароль:', password);
}
createAdmin().catch(error => {
    console.error(error.code === 'P2002' ? 'Логин занят' : 'Проверьте логин и подключение к базе');
    process.exitCode = 1;
}).finally(() => prisma.$disconnect());
