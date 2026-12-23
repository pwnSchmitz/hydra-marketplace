const byId = id => document.getElementById(id);
const money = value => Number(value).toLocaleString('ru-RU') + ' ₽';
const modal = byId('details');
const offers = [
    ['Звук без проводов', 'Наушники Air Buds', 'buds'],
    ['Время двигаться', 'Смарт-часы Pulse', 'watch'],
    ['Город в движении', 'Рюкзак City', 'bag']
];
let slide = 0;
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;

function banner(delta) {
    slide = (slide + delta + offers.length) % offers.length;
    const [headline, title, image] = offers[slide];
    const offer = byId('offer');
    offer.dataset.theme = image;
    offer.querySelector('strong').textContent = headline;
    offer.querySelector('span').textContent = title + '  →';
    offer.querySelector('img').src = 'assets/' + image + '.webp';
    byId('counter').textContent = (slide + 1) + ' / ' + offers.length;
    offer.onclick = () => {
        byId('searchInput').value = title;
        document.querySelector('[data-mode="all"]').click();
        byId('searchBtn').click();
        byId('catalog').scrollIntoView();
    };
}
function pause(value) {
    paused = value;
    byId('pause').textContent = paused ? '▶' : 'Ⅱ';
    byId('pause').setAttribute('aria-label', paused ? 'Продолжить' : 'Приостановить');
}
byId('pause').onclick = () => pause(!paused);
byId('prev').onclick = () => banner(-1);
byId('next').onclick = () => banner(1);
pause(paused);
banner(0);
setInterval(() => {
    if (!paused && !document.hidden && !document.querySelector('dialog[open]')) banner(1);
}, 5500);

document.querySelectorAll('.close').forEach(btn => btn.onclick = () => btn.closest('dialog').close());
document.querySelectorAll('a[href="#delivery"],a[href="#help"]').forEach(link => {
    link.onclick = event => {
        event.preventDefault();
        byId('shipping').showModal();
    };
});

let current;
async function openProduct(product) {
    const session = {};
    current = session;
    const digital = ['Digital Key', 'GameHub'].includes(product.shop?.name);
    const method = byId('method');
    const address = byId('address');
    const submit = byId('confirm');
    const feedback = byId('feedback');
    let quantity = 1;
    byId('checkout').reset();
    feedback.reset();
    feedback.hidden = false;
    feedback.querySelector('button').disabled = false;
    submit.disabled = false;
    byId('photo').src = product.imageUrl;
    byId('title').textContent = product.title;
    byId('shop').textContent = (product.shop?.name || 'HYDRA') + '  ·  Артикул ' + product.id;
    byId('description').textContent = product.description || (digital ? 'Цифровой товар' : 'Самовывоз или курьер по Саратову');
    byId('cost').textContent = money(product.price) + ' за шт.';
    for (const id of ['notice', 'comments', 'orderMessage']) byId(id).textContent = '';
    method.replaceChildren(...(digital ? [new Option('Электронная выдача', 'digital')] :
        [new Option('Самовывоз · бесплатно', 'pickup'), new Option('Курьер · 299 ₽', 'courier')]));
    function update() {
        const courier = method.value === 'courier';
        address.hidden = !courier;
        address.required = courier;
        byId('qty').value = quantity;
        byId('minus').disabled = quantity === 1;
        byId('plus').disabled = quantity === 20;
        byId('estimate').textContent = digital ? 'Доставка не требуется' :
            courier ? 'Через два дня по Саратову' : 'Завтра · Саратов, ул. Московская, 10';
        submit.textContent = 'Оформить за ' + money(product.price * quantity + (courier ? 299 : 0));
    }
    byId('minus').onclick = () => { quantity--; update(); };
    byId('plus').onclick = () => { quantity++; update(); };
    method.onchange = update;
    update();
    byId('checkout').onsubmit = async event => {
        event.preventDefault();
        submit.disabled = true;
        try {
            const order = await Api.post('/user/orders', {
                productId: product.id, quantity, delivery: method.value,
                address: address.hidden ? '' : address.value.trim()
            });
            if (current !== session) return;
            modal.close();
            showToast('Заказ №' + order.id + ' создан. Подробности в профиле.');
        } catch (error) {
            if (current !== session) return;
            byId('orderMessage').textContent = error.message;
            submit.disabled = false;
        }
    };
    let version = 0;
    async function reviews() {
        const id = ++version;
        const list = byId('comments');
        byId('score').textContent = 'Отзывы';
        try {
            const data = await Api.get('/products/' + product.id);
            if (current !== session || version !== id) return;
            const rows = data.reviews;
            list.replaceChildren();
            if (!rows.length) list.textContent = 'Отзывов пока нет. Будьте первым!';
            else {
                const average = rows.reduce((sum, row) => sum + row.rating, 0) / rows.length;
                byId('score').textContent = '★ ' + average.toFixed(1) + ' · Отзывы (' + rows.length + ')';
            }
            for (const row of rows) {
                const item = document.createElement('article');
                const author = document.createElement('strong');
                author.textContent = 'Аноним · ' + '★'.repeat(row.rating) + ' · ' + new Date(row.createdAt).toLocaleDateString('ru');
                const body = document.createElement('p');
                body.textContent = row.text;
                item.append(author, body);
                list.append(item);
            }
        } catch {
            if (current === session && version === id) list.textContent = 'Не удалось загрузить отзывы';
        }
    }
    feedback.onsubmit = async event => {
        event.preventDefault();
        const text = byId('comment').value.trim();
        if (!text) return;
        feedback.querySelector('button').disabled = true;
        try {
            await Api.post('/user/reviews', { productId: product.id, rating: Number(byId('rating').value), text });
            if (current !== session) return;
            feedback.hidden = true;
            byId('notice').textContent = 'Спасибо за отзыв!';
            await reviews();
        } catch (error) {
            if (current !== session) return;
            byId('notice').textContent = error.message;
            feedback.querySelector('button').disabled = false;
        }
    };
    modal.showModal();
    modal.scrollTop = 0;
    await reviews();
}
