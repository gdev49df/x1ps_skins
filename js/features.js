// Картинки на карточках «Всё, что нужно»: берутся из тех же данных, что и демо-меню.
for (const box of document.querySelectorAll('[data-pics]')) {
  const groups = box.dataset.pics.split(',').map((k) => D[k]), n = Number(box.dataset.n);
  // По очереди из каждой группы, чтобы на карточке были обе.
  const list = [];
  for (let i = 0; list.length < n && i < 40; i++) for (const g of groups) if (g[i]?.[1] && !list.includes(g[i][1]) && list.length < n) list.push(g[i][1]);
  for (const src of list) {
    const cell = document.createElement(src[0] === '#' ? 'i' : 'img');
    if (src[0] === '#') cell.style.background = `radial-gradient(circle at 34% 30%,#fff,${src} 38%,#14101f)`;
    else { cell.src = src; cell.alt = ''; }
    box.append(cell);
  }
}
