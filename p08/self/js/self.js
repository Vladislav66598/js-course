let state = {
    products: [
        { id: 1, name: 'Клавиатура', price: 1250 },
        { id: 2, name: 'Мышь', price: 790 },
        { id: 3, name: 'Коврик', price: 430 },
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
    li.innerHTML = '<span class="name"></span> <button class="minus" data-action="minus">−</button> <b class="qty"></b> <button class="plus" data-action="plus">+</button> <button data-action="remove">Удалить</button> <button data-action="favorite">В избранное</button>'
    li.querySelector('.name').textContent = `${p.name} ${p.price} ₽`
    created++
    return li
}
 
function updateCard(li, qty) {
    const qtyEl = li.querySelector('.qty')
    if (qtyEl.textContent !== String(qty)) {   // трогаем DOM, только если нужно
        qtyEl.textContent = qty
        li.querySelector('.minus').disabled = qty === 0
        updated++
    }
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
 
    const count = Object.values(s.cart).reduce((a, b) => a + b, 0)
    const total = s.products.reduce((sum, p) => sum + p.price * (s.cart[p.id] ?? 0), 0)
    document.getElementById('count').textContent = count
    document.getElementById('total').textContent = total
    console.log(`render: создано ${created}, обновлено ${updated}`)
}
 
function setState(patch) {
    state = { ...state, ...patch }
    render(state)
}
 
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
    if (!state.favorites.includes(id)) {
    setState({
        favorites: [...state.favorites, id]
    })
    if (action === 'favorite') {
    if (state.favorites.includes(id)) {
        setState({
            favorites: state.favorites.filter(favoriteId => favoriteId !== id)
        })
    } else {
        setState({
            favorites: [...state.favorites, id]
        })
    }
}
}
})
document.getElementById('search').addEventListener('input', (e) => setState({ search: e.target.value }))
 
render(state)

const list = document.getElementById('list');
const card = list.querySelector('li');

console.log(card);

document.addEventListener('click', () => {
    console.log('document capture');
}, true);

list.addEventListener('click', () => {
    console.log('list capture');
}, true);

card.addEventListener('click', () => {
    console.log('card capture');
}, true);

card.addEventListener('click', (e) => {
    e.stopPropagation();
    console.log('card bubble — всплытие остановлено');
});

list.addEventListener('click', () => {
    console.log('list bubble');
});

document.addEventListener('click', () => {
    console.log('document bubble');
});