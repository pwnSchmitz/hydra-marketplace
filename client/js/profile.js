function escapeText(value) {
    const node = document.createElement('span');
    node.textContent = value;
    return node.innerHTML;
}

document.addEventListener('DOMContentLoaded', async () => {
    if (!requireAuth()) return;

    // Переключение вкладок
    document.querySelectorAll('.menu-item[data-tab]').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
            item.classList.add('active');
            document.getElementById('tab-' + item.dataset.tab).classList.remove('hidden');
        });
    });

    // Загрузка профиля
    try {
        const me = await Api.get('/user/me');
        document.getElementById('profileGreeting').textContent = `Добро пожаловать, ${me.login}`;
        const role = document.createElement('p');
        const labels = { USER: 'Покупатель', SELLER: 'Продавец', ADMIN: 'Администратор' };
        role.textContent = labels[me.role] || 'Покупатель';
        document.getElementById('profileGreeting').after(role);
        if (['SELLER', 'ADMIN'].includes(me.role)) {
            Api.get('/user/dashboard').then(stats => {
                role.textContent += ' · Товаров: ' + stats.products + ' · Магазинов: ' + stats.shops;
                if (stats.users !== undefined) {
                    role.textContent += ' · Пользователей: ' + stats.users + ' · Заказов: ' + stats.orders;
                }
            }).catch(() => showToast('Статистика недоступна', true));
        }
        document.getElementById('headerLogin').textContent = me.login;
        document.getElementById('avatarLetter').textContent = me.login[0].toUpperCase();
        document.getElementById('financeBalance').textContent = Number(me.balance).toLocaleString('ru') + ' ₽';
        document.getElementById('settingsLogin').value = me.login;
        document.getElementById('settingsEmail').value = me.email;
    } catch (e) { console.error(e); }

    // Статистика
    try {
        const stats = await Api.get('/user/stats');
        document.getElementById('statOrders').textContent = stats.ordersCount;
        document.getElementById('statReviews').textContent = stats.reviewsCount;
        document.getElementById('statSpent').textContent = Number(stats.totalSpent).toLocaleString('ru') + ' ₽';
    } catch (e) {}

    // Отзывы
    try {
        const reviews = await Api.get('/user/reviews');
        const html = reviews.length ? reviews.map(r => `
            <div class="review-item">
                <div class="review-header">
                    <strong>${r.product?.title || 'Товар #' + r.productId}</strong>
                    <span class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
                </div>
                <p style="color:var(--text-muted);font-size:0.9rem;">${escapeText(r.text || 'Без текста')}</p>
                <small style="color:#555;">${new Date(r.createdAt).toLocaleDateString('ru')}</small>
            </div>
        `).join('') : '<div class="empty-msg">Пока нет отзывов</div>';
        document.getElementById('recentReviews').innerHTML = html;
        document.getElementById('reviewsList').innerHTML = html;
    } catch (e) {}

    // Заказы
    try {
        const orders = await Api.get('/user/orders');
        document.getElementById('ordersList').innerHTML = orders.length ? orders.map(o => `
            <div class="order-card">
                <div>
                    <strong>Заказ #${o.id}</strong>
                    ${o.productTitle ? `<p>${escapeText(o.productTitle)} × ${o.quantity}</p>
                    <small>${o.delivery === 'courier' ? 'Курьер · ' + escapeText(o.address) :
                        o.delivery === 'pickup' ? 'Самовывоз · Саратов, ул. Московская, 10' : 'Электронная выдача'}
                    ${o.arrival ? ' · ориентировочно ' + new Date(o.arrival).toLocaleDateString('ru') : ''}</small>` : ''}
                    <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">
                        ${new Date(o.createdAt).toLocaleString('ru')}
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:15px;">
                    <strong>${Number(o.totalAmount).toLocaleString('ru')} ₽</strong>
                    <span class="order-status status-${o.status}">${o.status}</span>
                </div>
            </div>
        `).join('') : '<div class="empty-msg">Заказов пока нет</div>';
    } catch (e) {}

    // Избранное
    try {
        const favs = JSON.parse(localStorage.getItem('favorites') || '[]');
        if (!favs.length) {
            document.getElementById('favoritesList').innerHTML = '<div class="empty-msg">Пусто</div>';
        } else {
            const all = await Api.get('/products');
            const filtered = all.filter(p => favs.includes(p.id));
            document.getElementById('favoritesList').innerHTML = filtered.map(p => `
                <div class="product-card">
                    <img src="${p.imageUrl || 'https://via.placeholder.com/300x200/161635/7b6ff0?text=No+Image'}" class="product-img">
                    <div class="product-info">
                        <div class="product-price">${Number(p.price).toLocaleString('ru')} ₽</div>
                        <div class="product-name">${p.title}</div>
                    </div>
                </div>
            `).join('') || '<div class="empty-msg">Пусто</div>';
        }
    } catch (e) {}

    // Настройки
    document.getElementById('saveSettings').addEventListener('click', async () => {
        try {
            await Api.patch('/user/me', {
                login: document.getElementById('settingsLogin').value,
                email: document.getElementById('settingsEmail').value
            });
            showToast('Сохранено!');
        } catch (e) { showToast(e.message, true); }
    });

    // Пополнение (имитация)
    document.getElementById('depositBtn').addEventListener('click', () => {
        const amt = Number(document.getElementById('depositAmount').value);
        if (!amt || amt < 100) return showToast('Минимум 100 ₽', true);
        showToast(`Заявка на пополнение ${amt} ₽ отправлена`);
    });
});
document.addEventListener('DOMContentLoaded', () => {
    for (const tab of document.querySelectorAll('[data-tab]')) {
        if (location.hash === '#' + tab.dataset.tab) tab.click();
    }
});
