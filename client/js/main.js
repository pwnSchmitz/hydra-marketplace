document.addEventListener('DOMContentLoaded', async () => {
    if (!requireAuth()) return;

    // Загрузка баланса
    try {
        const me = await Api.get('/user/me');
        document.getElementById('balanceDisplay').textContent =
            Number(me.balance).toLocaleString('ru') + ' ₽';
    } catch (e) {}

    // Загрузка товаров
    await loadProducts();

    // Поиск
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const doSearch = () => loadProducts(searchInput.value);
    searchBtn.addEventListener('click', doSearch);
    searchInput.addEventListener('input', debounce(doSearch, 400));
});

function debounce(fn, ms) {
    let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

async function loadProducts(query = '') {
    const container = document.getElementById('productsContainer');
    container.innerHTML = '<div class="loader"></div>';
    try {
        const products = await Api.get('/products' + (query ? `?q=${encodeURIComponent(query)}` : ''));
        if (!products.length) {
            container.innerHTML = '<div class="empty-msg">Ничего не найдено</div>';
            return;
        }
        const favs = JSON.parse(localStorage.getItem('favorites') || '[]');
        container.innerHTML = products.map(p => `
            <div class="product-card">
                ${p.isSale ? '<span class="badge-sale">SALE</span>' : ''}
                <img src="${p.imageUrl || 'https://via.placeholder.com/300x200/161635/7b6ff0?text=No+Image'}" class="product-img" alt="${p.title}">
                <div class="product-info">
                    <div class="product-price">${Number(p.price).toLocaleString('ru')} ₽</div>
                    <div class="product-name">${p.title}</div>
                    <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">🏪 ${p.shop?.name || 'HYDRA'}</div>
                    <div class="product-actions">
                        <button class="btn-buy" onclick="buyProduct(${p.id})">Купить</button>
                        <button class="btn-fav ${favs.includes(p.id) ? 'active' : ''}" onclick="toggleFav(${p.id}, this)">♥</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (e) {
        container.innerHTML = `<div class="empty-msg">Ошибка: ${e.message}</div>`;
    }
}

async function buyProduct(productId) {
    try {
        await Api.post('/user/orders', { productId });
        showToast('Заказ создан! Проверьте профиль.');
    } catch (e) {
        showToast(e.message, true);
    }
}

function toggleFav(id, btn) {
    let favs = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (favs.includes(id)) {
        favs = favs.filter(f => f !== id);
        btn.classList.remove('active');
    } else {
        favs.push(id);
        btn.classList.add('active');
    }
    localStorage.setItem('favorites', JSON.stringify(favs));
}