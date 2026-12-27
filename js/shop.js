// Оплата, код после покупки и проверка кода. Всё работает только рядом с воркером.
const api = async (path, body) => {
  try {
    const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    return await r.json();
  } catch { return {}; }
};
const byId = (id) => document.getElementById(id);
const store = { get() { try { return localStorage.getItem('x1ps-order') || localStorage.getItem('fives-order'); } catch { return null; } },
  set(v) { try { localStorage.setItem('x1ps-order', v); } catch { /* приватный режим */ } } };

// Кнопки «Купить»
(async () => {
  const buttons = document.querySelectorAll('[data-days]');
  if (!buttons.length || !(await api('ready')).ready) return;
  buttons.forEach((b) => {
    b.disabled = false;
    b.textContent = `Купить за ${b.dataset.price} ₽ →`;
    b.onclick = async () => {
      b.disabled = true;
      const days = Number(b.dataset.days), promo = days === 30 ? byId('promo')?.value.trim() : '';
      const d = await api('pay', { days, promo });
      if (d.url) { store.set(d.order); location.href = d.url; return; }
      b.disabled = false;
      alert(d.error || 'Платёж не создан, попробуйте позже');
    };
  });
})();

// Код после оплаты
(async () => {
  const box = byId('paid');
  if (!box) return;
  const fresh = new URLSearchParams(location.search).get('order');
  const id = fresh || store.get();
  if (!id) return;
  for (let n = 0; n < 15; n++) {
    const d = await api('order?id=' + encodeURIComponent(id));
    if (d.code) {
      box.hidden = false;
      byId('pt').textContent = 'Ваш код подписки';
      byId('pc').textContent = d.code;
      byId('key').value = d.code;
      store.set(id);
      return;
    }
    if (!fresh) return;
    box.hidden = false;
    if (n) byId('pt').textContent = d.error || 'Платёж ещё обрабатывается. Обновите страницу через пару минут.';
    await new Promise((done) => setTimeout(done, 4000));
  }
})();

// Проверка кода
byId('check')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const out = byId('result'), code = byId('key').value.trim().toUpperCase();
  out.textContent = 'Проверяю…';
  const d = await api('info', { code });
  out.textContent = '';
  if (!d.status) {
    const p = document.createElement('p');
    p.className = 'err';
    p.textContent = d.error || 'Сервер не отвечает, попробуйте позже';
    out.append(p);
    return;
  }
  const rows = [['Статус', d.status]];
  if (d.until) rows.push(['Действует до', new Date(d.until).toLocaleDateString('ru-RU')]);
  rows.push(['Срок, дней', d.days], ['Компьютеров', `${d.devices} из ${d.limit}`]);
  for (const [name, value] of rows) {
    const row = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b');
    a.textContent = name; b.textContent = value; row.append(a, b); out.append(row);
  }
});
