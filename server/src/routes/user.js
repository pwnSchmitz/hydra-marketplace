const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');
const { z } = require('zod');

const router = express.Router();
const prisma = new PrismaClient();

// Схема валидации обновления профиля
const updateProfileSchema = z.object({
    email: z.string().email().optional(),
    login: z.string().min(3).max(20).optional()
});

// Схема для создания отзыва
const reviewSchema = z.object({
    productId: z.number().int().positive(),
    rating: z.number().int().min(1).max(5),
    text: z.string().max(500).optional()
});

// ============================================
// GET /api/user/me — Получить данные текущего пользователя
// ============================================
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: {
                id: true,
                login: true,
                email: true,
                balance: true,
                role: true,
                createdAt: true
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================
// PATCH /api/user/me — Обновить профиль
// ============================================
router.patch('/me', authMiddleware, async (req, res) => {
    try {
        const { email, login } = updateProfileSchema.parse(req.body);

        // Проверяем уникальность
        if (login) {
            const existing = await prisma.user.findUnique({ where: { login } });
            if (existing && existing.id !== req.userId) {
                return res.status(400).json({ error: 'Login already taken' });
            }
        }

        if (email) {
            const existing = await prisma.user.findUnique({ where: { email } });
            if (existing && existing.id !== req.userId) {
                return res.status(400).json({ error: 'Email already taken' });
            }
        }

        const updatedUser = await prisma.user.update({
            where: { id: req.userId },
            data: { email, login },
            select: { id: true, login: true, email: true }
        });

        res.json({ message: 'Profile updated', user: updatedUser });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.errors });
        }
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================
// GET /api/user/reviews — Получить отзывы пользователя
// ============================================
router.get('/reviews', authMiddleware, async (req, res) => {
    try {
        const reviews = await prisma.review.findMany({
            where: { userId: req.userId },
            include: {
                product: {
                    select: { title: true, imageUrl: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(reviews);
    } catch (error) {
        console.error('Get reviews error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================
// POST /api/user/reviews — Создать отзыв
// ============================================
router.post('/reviews', authMiddleware, async (req, res) => {
    try {
        const { productId, rating, text } = reviewSchema.parse(req.body);

        // Проверяем, существует ли продукт
        const product = await prisma.product.findUnique({
            where: { id: productId }
        });

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        // Проверяем, не оставлял ли уже отзыв
        const existing = await prisma.review.findFirst({
            where: {
                userId: req.userId,
                productId
            }
        });

        if (existing) {
            return res.status(400).json({ error: 'Вы уже оставляли отзыв об этом товаре' });
        }

        const review = await prisma.review.create({
            data: {
                userId: req.userId,
                productId,
                rating,
                text
            },
            include: {
                product: { select: { title: true } }
            }
        });

        // Обновляем средний рейтинг продукта
        const allReviews = await prisma.review.findMany({
            where: { productId }
        });

        const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

        // Если у продукта есть магазин — обновляем рейтинг магазина
        if (product.shopId) {
            const shopReviews = await prisma.review.findMany({
                where: { product: { shopId: product.shopId } }
            });
            const shopAvg = shopReviews.reduce((sum, r) => sum + r.rating, 0) / shopReviews.length;

            await prisma.shop.update({
                where: { id: product.shopId },
                data: { rating: shopAvg }
            });
        }

        res.status(201).json(review);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.errors });
        }
        console.error('Create review error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================
// GET /api/user/orders — Получить заказы пользователя
// ============================================
router.get('/orders', authMiddleware, async (req, res) => {
    try {
        const orders = await prisma.order.findMany({
            where: { userId: req.userId },
            orderBy: { createdAt: 'desc' }
        });

        res.json(orders);
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================
// GET /api/user/stats — Статистика пользователя
// ============================================
router.get('/stats', authMiddleware, async (req, res) => {
    try {
        const ordersCount = await prisma.order.count({
            where: { userId: req.userId }
        });

        const reviewsCount = await prisma.review.count({
            where: { userId: req.userId }
        });

        const totalSpent = await prisma.order.aggregate({
            where: { userId: req.userId, status: 'COMPLETED' },
            _sum: { totalAmount: true }
        });

        res.json({
            ordersCount,
            reviewsCount,
            totalSpent: totalSpent._sum.totalAmount || 0
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/user/orders — создать заказ
router.post('/orders', authMiddleware, async (req, res) => {
    try {
        const input = z.object({
            productId: z.number().int().positive(),
            quantity: z.number().int().min(1).max(20).default(1),
            delivery: z.enum(['pickup', 'courier', 'digital']),
            address: z.string().trim().max(200).default('')
        }).safeParse(req.body);
        if (!input.success) return res.status(400).json({ error: 'Проверьте параметры заказа' });
        const { productId, quantity, delivery, address } = input.data;
        const product = await prisma.product.findUnique({
            where: { id: productId }, include: { shop: true }
        });
        if (!product) return res.status(404).json({ error: 'Product not found' });

        const digital = ['Digital Key', 'GameHub'].includes(product.shop.name);
        if (digital !== (delivery === 'digital') || (delivery === 'courier' && address.length < 5)) {
            return res.status(400).json({ error: 'Проверьте способ доставки и адрес' });
        }
        const days = delivery === 'courier' ? 2 : 1;
        const fee = delivery === 'courier' ? 299 : 0;
        const order = await prisma.order.create({
            data: {
                userId: req.userId, productTitle: product.title, quantity, delivery,
                address: delivery === 'courier' ? address : null,
                arrival: digital ? null : new Date(Date.now() + days * 86400000),
                totalAmount: product.price.mul(quantity).plus(fee), status: 'PENDING'
            }
        });
        res.status(201).json(order);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

router.get('/dashboard', authMiddleware, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.userId }, select: { role: true }
        });
        if (!user) return res.status(401).json({ error: 'Войдите снова' });
        if (!['SELLER', 'ADMIN'].includes(user.role)) {
            return res.status(403).json({ error: 'Нет доступа' });
        }
        const stats = { products: await prisma.product.count(), shops: await prisma.shop.count() };
        if (user.role === 'ADMIN') {
            stats.users = await prisma.user.count();
            stats.orders = await prisma.order.count();
        }
        res.json(stats);
    } catch {
        res.status(500).json({ error: 'Статистика недоступна' });
    }
});
module.exports = router;
