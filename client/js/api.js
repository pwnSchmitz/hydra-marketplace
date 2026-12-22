const API_URL = 'http://localhost:3000/api';

// Local artwork for demo products in existing databases.
const demoImages = new Map([
    ['Смартфон X-Pro 15', 'assets/phone.webp'],
    ['Ноутбук Gaming Z', 'assets/laptop.webp'],
    ['Наушники Bass 3000', 'assets/headset.webp'],
    ['Steam Gift 50$', 'assets/steam.webp'],
    ['PlayStation Plus 1год', 'assets/psplus.webp'],
    ['Windows 11 Pro Key', 'assets/windows.webp'],
    ['Office 2024', 'assets/office.webp'],
    ['Куртка Winter Pro', 'assets/jacket.webp']
]);

function resolveProductImage(product) {
    if (!product.imageUrl || product.imageUrl.startsWith('https://via.placeholder.com/')) {
        product.imageUrl = demoImages.get(product.title) || 'assets/logo.png';
    }
    return product;
}

const Api = {
    getToken() {
        return localStorage.getItem('token');
    },

    async request(path, options = {}) {
        const token = this.getToken();
        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const res = await fetch(`${API_URL}${path}`, { ...options, headers });

        // Если токен протух — редирект на логин
        if (res.status === 401) {
            localStorage.clear();
            if (!window.location.pathname.includes('login.html')) {
                window.location.href = 'login.html';
            }
            throw new Error('Не авторизован');
        }

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
        if (path.split('?')[0] === '/products' && Array.isArray(data)) {
            return data.map(resolveProductImage);
        }
        return data;
    },

    get(path) { return this.request(path); },
    post(path, body) { return this.request(path, { method: 'POST', body: JSON.stringify(body) }); },
    patch(path, body) { return this.request(path, { method: 'PATCH', body: JSON.stringify(body) }); },
};

function showToast(msg, isError = false) {
    const t = document.createElement('div');
    t.className = 'toast' + (isError ? ' error' : '');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
}