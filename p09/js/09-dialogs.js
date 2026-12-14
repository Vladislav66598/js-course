document.getElementById('remove').addEventListener('click', () => {
    console.log('до alert');
    alert('товар будет удален из корзины');
    console.log('после alert');
    const ok = confirm('удалить "клавиатура"?');
    console.log('confirm вернул:', ok);
    const reason = prompt('почему удаляете?', 'передумал');
    console.log('prompt вернул:', reason)
})

console.log('нашлось "мышь":', window.find('мышь'));
console.log('выделено:', String(getSelection()));
console.log('нашлось "монитор":', window.find('монитор'));