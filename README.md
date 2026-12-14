# 🐙 HYDRA Marketplace

Современный маркетплейс с авторизацией, каталогом товаров и личным кабинетом.

![Node.js](https://img.shields.io/badge/Node.js-20.x-2ed573)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748)
![Express](https://img.shields.io/badge/Express-4.x-000000)
![License](https://img.shields.io/badge/license-Private-red)

---

## ✨ Возможности

- 🔐 Авторизация по логину и паролю (JWT + bcrypt)
- 🛍️ Каталог товаров с живым поиском
- 👤 Личный кабинет: заказы, отзывы, избранное, настройки
- 💳 Баланс и история транзакций
- ⭐ Система рейтингов товаров и магазинов
- 🛡️ Garant Service — защита сделок
- 🎁 Акции и скидки (SALE-метки)
- 📊 Статистика пользователя

---

## 🛠️ Стек технологий

### Frontend
- HTML5 / CSS3 (CSS Variables, Grid, Flexbox)
- Vanilla JavaScript (ES6+)
- Fetch API
- Без сборщиков — чистый код

### Backend
- Node.js 20+
- Express.js
- Prisma ORM (типобезопасный)
- PostgreSQL 16
- JWT для авторизации
- bcryptjs для хэширования паролей
- Zod для валидации
- CORS для кросс-доменных запросов
- Nodemon для разработки

---

## 📁 Структура проекта

```
hydra-marketplace/
├── client/                  # Фронтенд
│   ├── index.html           # Главная (каталог)
│   ├── login.html           # Вход / Регистрация
│   ├── profile.html         # Личный кабинет
│   ├── assets/
│   │   └── logo.png
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── api.js           # Обёртка над fetch
│       ├── auth.js          # Защита роутов
│       ├── login.js         # Логика входа
│       ├── main.js          # Главная страница
│       └── profile.js       # Кабинет
│
├── server/                  # Бэкенд
│   ├── package.json
│   ├── .env                 # Секреты (в .gitignore)
│   ├── prisma/
│   │   ├── schema.prisma    # Схема БД
│   │   ├── seed.js          # Демо-данные
│   │   └── migrations/
│   └── src/
│       ├── app.js           # Точка входа
│       ├── routes/
│       │   ├── auth.js      # /api/auth/*
│       │   ├── user.js      # /api/user/*
│       │   └── products.js  # /api/products/*
│       └── middleware/
│           └── auth.js      # JWT проверка
│
└── README.md
```

---

## 🚀 Быстрый старт

### Требования

- Node.js 20+ — https://nodejs.org
- PostgreSQL 16+ — https://www.postgresql.org/download
- Git — https://git-scm.com

### 1. Клонирование

```bash
git clone https://github.com/pwnSchmitz/hydra-marketplace.git
cd hydra-marketplace
```

### 2. Создание базы данных

Открой pgAdmin или psql:

```sql
CREATE DATABASE hydra_db;
```

### 3. Переменные окружения

Создай файл `server/.env`:

```env
DATABASE_URL="postgresql://postgres:ТВОЙ_ПАРОЛЬ@localhost:5432/hydra_db"
JWT_SECRET="твоя_длинная_случайная_строка_минимум_32_символа"
PORT=3000
NODE_ENV=development
```

### 4. Установка зависимостей

```bash
cd server
npm install
```

### 5. Миграции БД

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 6. Демо-данные

```bash
npm run seed
```

Создастся пользователь:
- Логин: `demo`
- Пароль: `password123`
- Баланс: 5000 ₽

Также добавится 4 магазина и 8 товаров.

### 7. Запуск бэкенда

```bash
npm run dev
```

Сервер на http://localhost:3000

### 8. Запуск фронтенда

В новом терминале:

```bash
cd client
npx serve -l 5500
```

Или через Live Server в VS Code.

Открой http://localhost:5500/login.html

---

## 🔌 API Endpoints

### Auth

| Метод | URL | Описание | Auth |
|-------|-----|----------|------|
| POST | /api/auth/register | Регистрация | Нет |
| POST | /api/auth/login | Вход | Нет |

### User

| Метод | URL | Описание | Auth |
|-------|-----|----------|------|
| GET | /api/user/me | Данные профиля | Да |
| PATCH | /api/user/me | Обновить профиль | Да |
| GET | /api/user/stats | Статистика | Да |
| GET | /api/user/reviews | Мои отзывы | Да |
| POST | /api/user/reviews | Создать отзыв | Да |
| GET | /api/user/orders | Мои заказы | Да |
| POST | /api/user/orders | Создать заказ | Да |

### Products

| Метод | URL | Описание | Auth |
|-------|-----|----------|------|
| GET | /api/products | Список товаров | Да |
| GET | /api/products/:id | Один товар | Да |

### Пример запроса

```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"login\":\"demo\",\"password\":\"password123\"}"
```

Ответ:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "userId": 1
}
```

---

## 🗄️ Схема базы данных

```
User          Order          Review
  id            id             id
  login         userId         userId
  email         totalAmount    productId
  password      status         rating
  balance       createdAt      text
  role                         createdAt
  createdAt
       \           |             |
        \          |             |
         \         v             v
          Shop --> Product <-- (связь)
```

---

## 🔒 Безопасность

- Пароли хэшируются bcrypt (10 раундов)
- JWT токены с истечением 7 дней
- Middleware проверяет токен на защищённых роутах
- Zod валидирует все входные данные
- Prisma защищает от SQL-инъекций
- .env в .gitignore — секреты не попадают в репо
- CORS настроен

---

## 📝 Скрипты

```bash
npm run dev      # Запуск с nodemon
npm run start    # Продакшн запуск
npm run seed     # Наполнение БД
npx prisma studio # GUI для базы данных
```

---

## 🐛 Частые проблемы

### npm не работает в PowerShell

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Или используй CMD вместо PowerShell.

### Порт 3000 занят

```powershell
netstat -ano | findstr :3000
taskkill /PID ТВОЙ_PID /F
```

### P1001: Can't reach database server

Проверь что PostgreSQL запущен через services.msc.

### CORS error в браузере

Убедись что в app.js есть `app.use(cors())` до роутов.

### logo.png 404

Положи файл в `client/assets/logo.png`.

---

## 🤝 Развитие

Потенциальные улучшения:

- [ ] Оплата через крипто-шлюз
- [ ] Чат с продавцом в реальном времени
- [ ] Админ-панель для управления товарами
- [ ] Email-подтверждение регистрации
- [ ] 2FA через TOTP
- [ ] Кэширование через Redis
- [ ] Docker-compose для быстрого развёртывания
- [ ] Тесты (Jest + Supertest)
- [ ] CI/CD через GitHub Actions

---

## 📄 Лицензия

Private. Все права защищены.

© 2026 HYDRA Marketplace.

---

## 👨‍💻 Автор

**pwnSchmitz**

**vkusno143**
