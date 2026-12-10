let state = {
    products: [
    { id: 1, name: 'Клавиатура', price: 1250, description: 'Механическая, USB' },
    { id: 2, name: 'Мышь', price: 790, description: 'Оптическая, 6 кнопок' },
    { id: 3, name: 'Коврик', price: 430, description: 'Тканевый, 300×250 мм' },
],
    cart: {},
    search: '',
    favorites: []
};
const cards = new Map();   // id -> элемент <li>, наш «ключ»
let created = 0, updated = 0
 
function createCard(p) {
    const li = document.createElement('li')
    li.className = 'product'
    li.dataset.id = p.id
    li.innerHTML = '<span class="name"></span> <button class="minus" data-action="minus">−</button> <input class="qty" type="number" min="0" value="0"> <button class="plus" data-action="plus">+</button> <button data-action="remove">Удалить</button> <button data-action="favorite">В избранное</button>'
    li.querySelector('.name').textContent = `${p.name} ${p.price} ₽`
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = p.description;
    li.append(tooltip);
    created++
    return li
}
 
function updateCard(li, qty) {
    const qtyEl = li.querySelector('.qty')
    if (qtyEl.value !== String(qty)) {
        qtyEl.value = qty;
        updated++
    }

    li.querySelector('.minus').disabled = qty === 0;
}

function render(s) {
    const list = document.getElementById('list')
    const visible = s.products.filter((p) =>
        p.name.toLowerCase().includes(s.search.toLowerCase()))
    const visibleIds = new Set(visible.map((p) => p.id))
 
    for (const [id, li] of cards) {     // 1. удалить лишние
        if (!visibleIds.has(id)) { li.remove(); cards.delete(id) }
    }
    visible.forEach((p, index) => {     // 2. создать новые, обновить старые
        let li = cards.get(p.id)
        if (!li) { li = createCard(p); cards.set(p.id, li) }
        updateCard(li, s.cart[p.id] ?? 0)
        if (list.children[index] !== li) list.insertBefore(li, list.children[index] ?? null)
    })
 
    
    console.log(`render: создано ${created}, обновлено ${updated}`)
}
 
function setState(patch) {
    state = { ...state, ...patch }
    render(state)

    if (patch.cart) notifyCartChanged();
}

function notifyCartChanged() {
    const count = Object.values(state.cart).reduce((a, b) => a + b, 0);
    const total = state.products.reduce((sum, p) => sum + p.price * (state.cart[p.id] ?? 0), 0);

    const event = new CustomEvent('cart:changed', {
    detail: { total, count }
});

    document.dispatchEvent(event);
}
document.addEventListener('cart:changed', (e) => {
    document.getElementById('count').textContent = e.detail.count;
});

document.addEventListener('cart:changed', (e) => {
    document.getElementById('sidebar-count').textContent = e.detail.count;
    document.getElementById('sidebar-total').textContent = e.detail.total;
    document.getElementById('total').textContent = e.detail.total;
});

document.addEventListener('cart:changed', (e) => {
    document.title = `Каталог (${e.detail.count})`;
});
 
document.getElementById('list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]')
    if (!btn) return
    const li = btn.closest('li')
    const action = btn.dataset.action;
    const id = Number(li.dataset.id)
    const qty = state.cart[id] ?? 0
    if (action === 'plus') setState({ cart: { ...state.cart, [id]: qty + 1 } })
    if (action === 'minus') setState({ cart: { ...state.cart, [id]: qty - 1 } })
    if (action === 'remove') setState({cart: {...state.cart, [id]: 0}})
   if (action === 'favorite') {
    if (state.favorites.includes(id)) {
        setState({
            favorites: state.favorites.filter(favoriteId => favoriteId !== id)
        });
    } else {
        setState({
            favorites: [...state.favorites, id]
        });
    }
}
})
document.getElementById('search').addEventListener('input', (e) => setState({ search: e.target.value }))
 
render(state)

const search = document.getElementById('search');
let active = -1;
let draggedCard = null;
let startX = 0;
let startY = 0;

document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== search) {
        e.preventDefault();
        search.focus();
        console.log('фокус в поиске');
    }

    if (e.key === 'Escape' && document.activeElement === search) {
        search.value = '';
        setState({ search: '' });
        search.blur();
        console.log('поиск очищен');
    }

    if (e.ctrlKey && e.key === 'Enter' && e.target.matches('.qty')) {
        const li = e.target.closest('li');
        const id = Number(li.dataset.id);
        const amount = Number(e.target.value);

        if (amount <= 0) return;

        const qty = state.cart[id] ?? 0;

        setState({
            cart: { ...state.cart, [id]: qty + amount }
        });
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();

    const items = [...document.querySelectorAll('.product')];

    if (items.length === 0) return;

    items[active]?.classList.remove('active');

    active = (active + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;

    items[active].classList.add('active');
    console.log('выбран товар', items[active].dataset.id);
}   
});

const list = document.getElementById('list');
let tooltipTimer;

list.addEventListener('pointerover', (e) => {
    const card = e.target.closest('.product');

    if (!card || card.contains(e.relatedTarget)) return;

    tooltipTimer = setTimeout(() => {
        card.querySelector('.tooltip').style.display = 'block';
    }, 300);
});

list.addEventListener('pointerout', (e) => {
    const card = e.target.closest('.product');

    if (!card || card.contains(e.relatedTarget)) return;

    clearTimeout(tooltipTimer);
    card.querySelector('.tooltip').style.display = 'none';
});

list.addEventListener('pointerdown', (e) => {
    const card = e.target.closest('.product');

    if (!card || e.target.closest('button, input')) return;
    draggedCard = card;
    startX = e.clientX;
    startY = e.clientY;

    card.setPointerCapture(e.pointerId);

    draggedCard.classList.add('dragging');

    console.log('Начато перетаскивание товара', card.dataset.id);
});

list.addEventListener('pointermove', (e) => {
    if (!draggedCard) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    draggedCard.style.transform = `translate(${dx}px, ${dy}px)`;
});

document.addEventListener('pointerup', (e) => {
    if (!draggedCard) return;

    const cart = document.getElementById('cart');
    const cartRect = cart.getBoundingClientRect();

    const isOverCart =
        e.clientX >= cartRect.left &&
        e.clientX <= cartRect.right &&
        e.clientY >= cartRect.top &&
        e.clientY <= cartRect.bottom;

    if (isOverCart) {
        const id = Number(draggedCard.dataset.id);
        const qty = state.cart[id] ?? 0;

        setState({
            cart: { ...state.cart, [id]: qty + 1 }
        });

        console.log('Товар добавлен перетаскиванием');
    }

    draggedCard.style.transform = '';
    draggedCard.classList.remove('dragging');
    draggedCard = null;
});

const modal = document.getElementById('modal');
const checkout = document.getElementById('checkout');
const closeModalButton = document.getElementById('close-modal');

let modalController = null;
let keydownCalls = 0;

function openModal() {
    modal.showModal();

    modalController = new AbortController();

    document.addEventListener('keydown', (e) => {
        keydownCalls++;

        document.getElementById('key-count').textContent = keydownCalls;

        if (e.key === 'Escape') {
            e.preventDefault();
            closeModal();
        }
    }, { signal: modalController.signal });
}

function closeModal() {
    modal.close();
    modalController.abort();
    modalController = null;
}

checkout.addEventListener('click', openModal);
closeModalButton.addEventListener('click', closeModal);

function testCartButtons() {
    const card = document.querySelector('.product');

    const plusButton = card.querySelector('[data-action="plus"]');
    const minusButton = card.querySelector('[data-action="minus"]');

    const id = Number(card.dataset.id);
    const before = state.cart[id] ?? 0;

    plusButton.dispatchEvent(
    new MouseEvent('click', { bubbles: true })
    );

    console.assert(
    state.cart[id] === before + 1,
    'Ошибка: кнопка + работает неправильно'
    );

    minusButton.dispatchEvent(
    new MouseEvent('click', { bubbles: true })
    );

    console.assert(
    (state.cart[id] ?? 0) === before,
    'Ошибка: кнопка − работает неправильно'
    );
}
testCartButtons();