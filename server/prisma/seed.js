const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding...');

    // Демо-пользователь
    const hash = await bcrypt.hash('password123', 10);
    await prisma.user.upsert({
        where: { login: 'demo' },
        update: {},
        create: { login: 'demo', password: hash, email: 'demo@hydra.io', balance: 5000 }
    });

    // Магазины
    const shops = await Promise.all([
        prisma.shop.create({ data: { name: 'ElectroWorld', rating: 4.9 } }),
        prisma.shop.create({ data: { name: 'Digital Key', rating: 4.7 } }),
        prisma.shop.create({ data: { name: 'GameHub', rating: 4.8 } }),
        prisma.shop.create({ data: { name: 'Fashion Store', rating: 4.6 } })
    ]);

    // Товары
    const products = [
        { title: 'Смартфон X-Pro 15', price: 89990, shopId: shops[0].id, isSale: true, imageUrl: 'https://via.placeholder.com/300x200/161635/7b6ff0?text=Phone' },
        { title: 'Ноутбук Gaming Z', price: 120000, shopId: shops[0].id, isSale: false, imageUrl: 'https://via.placeholder.com/300x200/161635/7b6ff0?text=Laptop' },
        { title: 'Наушники Bass 3000', price: 4500, shopId: shops[0].id, isSale: true, imageUrl: 'https://via.placeholder.com/300x200/161635/7b6ff0?text=Headphones' },
        { title: 'Steam Gift 50$', price: 5200, shopId: shops[2].id, isSale: false, imageUrl: 'https://via.placeholder.com/300x200/161635/7b6ff0?text=Steam' },
        { title: 'PlayStation Plus 1год', price: 3900, shopId: shops[2].id, isSale: true, imageUrl: 'https://via.placeholder.com/300x200/161635/7b6ff0?text=PS+' },
        { title: 'Windows 11 Pro Key', price: 1900, shopId: shops[1].id, isSale: false, imageUrl: 'https://via.placeholder.com/300x200/161635/7b6ff0?text=Win11' },
        { title: 'Office 2024', price: 2400, shopId: shops[1].id, isSale: true, imageUrl: 'https://via.placeholder.com/300x200/161635/7b6ff0?text=Office' },
        { title: 'Куртка Winter Pro', price: 7900, shopId: shops[3].id, isSale: false, imageUrl: 'https://via.placeholder.com/300x200/161635/7b6ff0?text=Jacket' }
    ];

    for (const p of products) {
        await prisma.product.create({ data: p });
    }

    console.log('✅ Seed complete. Demo user: login=demo, password=password123');
}

main().catch(e => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());