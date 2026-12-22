const styles = document.createElement('link');
styles.rel = 'stylesheet';
styles.href = 'assets/catalog.css';
document.head.append(styles);

document.addEventListener('DOMContentLoaded', () => {
    if (!requireAuth()) return;
    const grid = document.querySelector('#productsContainer');
    const input = document.querySelector('#searchInput');
    const heading = document.querySelector('.section-title');
    const filters = document.createElement('div');
    filters.className = 'filters';
    filters.innerHTML = `
        <button type="button" aria-pressed="true" data-mode="all">Все товары</button>
        <button type="button" aria-pressed="false" data-mode="sale">Акции</button>
        <button type="button" aria-pressed="false" data-mode="saved">Избранное</button>
        <select aria-label="Сортировка">
            <option value="0">По умолчанию</option>
            <option value="1">Сначала дешевле</option>
            <option value="-1">Сначала дороже</option>
        </select>`;
    heading.after(filters);
    grid.setAttribute('aria-live', 'polite');
    const sort = filters.querySelector('select');
    const favorites = new Set(JSON.parse(localStorage.getItem('favorites') || '[]'));
    let products = [];
    let mode = 'all';
    let timer;
    let requestId = 0;

    function selectMode(next) {
        mode = next;
        filters.querySelectorAll('button').forEach(button =>
            button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
        render();
    }

    filters.querySelectorAll('button').forEach(button =>
        button.onclick = () => selectMode(button.dataset.mode));
    sort.onchange = render;
    document.querySelector('a[href="#sale"]').onclick = event => {
        event.preventDefault();
        selectMode('sale');
        heading.scrollIntoView();
    };

    function render() {
        const visible = products.filter(p => mode === 'all' ||
            (mode === 'sale' ? p.isSale : favorites.has(p.id)));
        if (sort.value !== '0') visible.sort((a, b) => (a.price - b.price) * Number(sort.value));
        heading.textContent = 'Каталог товаров · ' + visible.length;
        grid.replaceChildren(...visible.map(card));
        if (!visible.length) grid.textContent = mode === 'saved'
            ? 'Нет подходящих товаров в избранном' : 'Ничего не найдено';
    }

    function card(product) {
        const el = document.createElement('article');
        el.className = 'product-card';
        el.innerHTML = `
            <img class="product-img" loading="lazy" alt="">
            <span class="badge-sale">Акция</span>
            <button class="heart" type="button"></button>
            <div class="product-info">
                <div class="product-price"></div>
                <h3 class="product-name"></h3>
                <div class="seller"></div>
                <button class="btn-buy" type="button">Купить</button>
            </div>`;
        const image = el.querySelector('img');
        image.alt = product.title;
        image.onerror = () => {
            image.onerror = null;
            image.src = 'assets/logo.png';
            image.style.objectFit = 'contain';
        };
        image.src = product.imageUrl;
        el.querySelector('.badge-sale').hidden = !product.isSale;
        el.querySelector('.product-price').textContent = Number(product.price).toLocaleString('ru-RU') + ' ₽';
        el.querySelector('h3').textContent = product.title;
        el.querySelector('.seller').textContent = product.shop?.name || 'HYDRA';
        const heart = el.querySelector('.heart');
        function updateHeart() {
            const saved = favorites.has(product.id);
            heart.textContent = saved ? '♥' : '♡';
            heart.setAttribute('aria-pressed', String(saved));
            heart.setAttribute('aria-label', 'Избранное: ' + product.title);
        }
        updateHeart();
        heart.onclick = () => {
            if (!favorites.delete(product.id)) favorites.add(product.id);
            localStorage.setItem('favorites', JSON.stringify([...favorites]));
            if (mode === 'saved') render();
            else updateHeart();
        };
        const buy = el.querySelector('.btn-buy');
        buy.onclick = async () => {
            buy.disabled = true;
            try {
                await Api.post('/user/orders', {productId: product.id});
                showToast('Заказ создан! Проверьте профиль.');
            } catch (error) {
                showToast(error.message, true);
            } finally {
                buy.disabled = false;
            }
        };
        return el;
    }

    async function search() {
        clearTimeout(timer);
        const id = ++requestId;
        try {
            const result = await Api.get('/products?q=' + encodeURIComponent(input.value.trim()));
            if (id !== requestId) return;
            products = result;
            render();
        } catch (error) {
            if (id === requestId) grid.textContent = error.message;
        }
    }

    input.placeholder = 'Поиск по названию или описанию';
    input.oninput = () => {
        clearTimeout(timer);
        timer = setTimeout(search, 400);
    };
    input.onkeydown = event => { if (event.key === 'Enter') search(); };
    document.querySelector('#searchBtn').onclick = search;
    Api.get('/user/me').then(me => {
        document.querySelector('#balanceDisplay').textContent = Number(me.balance).toLocaleString('ru-RU') + ' ₽';
    }).catch(() => {});
    if (location.hash === '#sale') selectMode('sale');
    search();
});
