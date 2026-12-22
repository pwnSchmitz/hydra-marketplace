const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod'); // Валидация данных
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();
const SECRET_KEY = require('../session');

// Схема валидации
const registerSchema = z.object({
    login: z.string().min(3).max(20),
    password: z.string().min(6),
    email: z.string().email(),
    role: z.enum(['USER', 'SELLER']).default('USER')
});

// РЕГИСТРАЦИЯ
router.post('/register', async (req, res) => {
    try {
        const { login, password, email, role } = registerSchema.parse(req.body);

        // Проверка существующего юзера
        const existingUser = await prisma.user.findFirst({
            where: { OR: [{ login }, { email }] }
        });
        if (existingUser) return res.status(400).json({ error: 'User already exists' });

        // Хэширование пароля (bcrypt)
        const hashedPassword = await bcrypt.hash(password, 10);

        // Создание юзера
        const user = await prisma.user.create({
            data: { login, password: hashedPassword, email, role }
        });

        // Генерация токена
        const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '7d' });

        res.status(201).json({ token, userId: user.id, role: user.role });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ВХОД
router.post('/login', async (req, res) => {
    try {
        const { login, password } = req.body;
        
        const user = await prisma.user.findUnique({ where: { login } });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return res.status(401).json({ error: 'Invalid password' });

        const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '7d' });

        res.json({ token, userId: user.id, role: user.role });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;