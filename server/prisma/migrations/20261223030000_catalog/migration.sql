BEGIN;
ALTER TABLE "Order"
    ADD COLUMN "productTitle" TEXT,
    ADD COLUMN "quantity" INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN "delivery" TEXT,
    ADD COLUMN "address" TEXT,
    ADD COLUMN "arrival" TIMESTAMP(3);
INSERT INTO "Shop" ("name") VALUES ('Hydra Store') ON CONFLICT ("name") DO NOTHING;
INSERT INTO "Product" ("title", "price", "description", "imageUrl", "isSale", "shopId")
SELECT v.title, v.price, v.details, 'assets/' || v.photo || '.webp', v.sale, s.id
FROM "Shop" s CROSS JOIN (VALUES
 ('Мышь Air M1',1490,'Беспроводная мышь с тихими кнопками и USB-приёмником.','mouse',true),
 ('Клавиатура Mini 68',4590,'Компактная механическая клавиатура с подсветкой и кабелем USB-C.','keys',false),
 ('Смарт-часы Pulse',5490,'Шагомер, мониторинг сна и уведомления со смартфона.','watch',true),
 ('Наушники Air Buds',2990,'Внутриканальные Bluetooth-наушники с зарядным кейсом.','buds',false),
 ('Колонка Wave',3290,'Портативная акустика с Bluetooth и зарядкой USB-C.','speaker',true),
 ('Геймпад Orbit',3890,'Беспроводной контроллер для ПК с двумя стиками и вибрацией.','pad',false),
 ('Внешний аккумулятор 10 000 мА·ч',2190,'Портативный аккумулятор для зарядки телефона в дороге.','power',false),
 ('Веб-камера Focus',2490,'Камера Full HD с креплением на монитор.','camera',true),
 ('Рюкзак City',2790,'Городской рюкзак с отделением для ноутбука до 15 дюймов.','bag',false),
 ('Худи Sand',3190,'Свободный крой, мягкий хлопок и объёмный капюшон. Размер M.','hoodie',true),
 ('Кроссовки Street',4990,'Белые кроссовки на гибкой подошве. Размер 42.','shoes',false),
 ('Термобутылка Steel',1290,'Бутылка из нержавеющей стали с двойными стенками, 500 мл.','bottle',true)
) AS v(title,price,details,photo,sale)
WHERE s.name = 'Hydra Store' AND NOT EXISTS (
 SELECT 1 FROM "Product" p WHERE p."shopId" = s.id AND p.title = v.title
);
COMMIT;
