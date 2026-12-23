const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/products — список (публичный, но требует авторизации для MVP)
router.get('/', authMiddleware, async (req, res) => {
    try {
        const { q } = req.query;
        const where = q ? {
            OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } }
            ]
        } : {};

        const products = await prisma.product.findMany({
            where,
            include: { shop: { select: { name: true } } },
            orderBy: { id: 'asc' },
            take: 50
        });
        res.json(products);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// GET /api/products/:id
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const product = await prisma.product.findUnique({
            where: { id: Number(req.params.id) },
            include: { shop: true, reviews: {
                select: { rating: true, text: true, createdAt: true },
                orderBy: { createdAt: 'desc' }
            } }
        });
        if (!product) return res.status(404).json({ error: 'Not found' });
        res.json(product);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

module.exports = router;