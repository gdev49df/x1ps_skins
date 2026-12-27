// Личный кабинет. Показывает только то, что сайт знает на самом деле.
(() => {
  const guest = document.getElementById('guest'), root = document.getElementById('me');
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((k) => k !== null && k !== undefined)); return e; };
  const button = (text, run, cls = 'b') => { const b = el('button', cls, text); b.type = 'button'; b.onclick = () => run(b); return b; };
  const link = (text, href, cls) => { const a = el('a', cls, text); a.href = href; return a; };
  const date = (ms) => new Date(ms).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
  let data = null, tab = location.hash.slice(1) || 'view', note = '', shown = null;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Блоки вкладки выезжают по очереди, числа добегают до значения.
  function appear() {
    if (still) return;
    root.querySelectorAll('.sh, .card').forEach((e, i) => e.animate(
      [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }],
      { duration: 400, delay: i * 60, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' }));
    root.querySelectorAll('.stat b').forEach((b) => {
      const end = Number(b.textContent);
      if (!Number.isInteger(end) || end < 1) return;
      const from = performance.now();
      const step = (now) => { const k = Math.min(1, (now - from) / 800); b.textContent = Math.round(end * k); if (k < 1) requestAnimationFrame(step); };
      b.textContent = 0; requestAnimationFrame(step);
    });
  }

  async function send(action, body) {
    note = '';
    try {
      const r = await fetch('/api/profile/' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json();
      if (d.nick) data = d; else note = d.error || 'Не получилось, попробуй позже';
    } catch { note = 'Сервер не отвечает, попробуй позже'; }
    draw();
  }

  // Картинку уменьшаем прямо в браузере: на сервер уходит маленький JPEG.
  function pick(kind, width, height) {
    const input = el('input'); input.type = 'file'; input.accept = 'image/*';
    input.onchange = async () => {
      try {
        const img = await createImageBitmap(input.files[0]);
        const c = el('canvas'); c.width = width; c.height = height;
        const k = Math.max(width / img.width, height / img.height);
        c.getContext('2d').drawImage(img, (width - img.width * k) / 2, (height - img.height * k) / 2, img.width * k, img.height * k);
        await send('image', { kind, image: c.toDataURL('image/jpeg', 0.82) });
      } catch { note = 'Не получилось прочитать картинку, выбери другую'; draw(); }
    };
    input.click();
  }

  const face = (p, cls) => {
    if (!p.avatar) return el('i', cls, p.nick[0].toUpperCase());
    const img = el('img', cls); img.src = p.avatar; img.alt = ''; return img;
  };
  const head = (title, text) => el('div', 'sh', el('h2', '', title), el('p', '', text));
  const card = (...kids) => el('div', 'card', ...kids);
  const empty = (text) => el('div', 'none', text);
  const stat = (name, value) => el('div', 'card stat', el('small', '', name), el('b', '', String(value)));
  const wide = (e) => { e.classList.add('wide'); return e; };
  const form = (hint, label, max, run) => {
    const input = el('input'); input.placeholder = hint; input.maxLength = max; input.required = true; input.autocomplete = 'off';
    const f = el('form', 'row', input, el('button', 'b p', label));
    f.onsubmit = (e) => { e.preventDefault(); run(input.value); };
    return f;
  };
  const copy = (text) => button('Копировать', (b) => { navigator.clipboard.writeText(text).then(() => { b.textContent = 'Скопировано'; }, () => { b.textContent = 'Не вышло'; }); });

  // Действующая подписка: самая поздняя дата среди активных кодов.
  const until = () => Math.max(0, ...data.codes.filter((c) => c.status === 'Активен').map((c) => c.until));

  const person = (p, ...buttons) => el('div', 'item', face(p, 'mini'), el('b', '', p.nick), el('span', 'acts', ...buttons));
  // Где сейчас друг и сколько от него новых сообщений.
  const where = (p) => el('small', p.online ? 'on' : '', p.online ? (p.server ? 'Играет на ' + p.server : 'В сети') : 'Не в сети');
  const pal = (p) => el('div', 'item', face(p, 'mini'), el('span', 'nm', el('b', '', p.nick), where(p)),
    el('span', 'acts', p.server ? button('Скопировать адрес', (b) => { navigator.clipboard.writeText(p.server).then(() => { b.textContent = 'Скопировано'; }, () => {}); }) : null,
      button(p.unread ? `Написать · ${p.unread}` : 'Написать', () => talk(p), p.unread ? 'b p' : 'b'),
      button('Удалить', () => { if (confirm(`Удалить ${p.nick} из друзей?`)) send('unfriend', { nick: p.nick }); })));

  // Окно переписки: новые сообщения подтягиваются раз в несколько секунд.
  function talk(p) {
    const log = el('div', 'log'), input = el('input'), err = el('output', 'err'), box = el('dialog', 'ask talk');
    let last = -1, timer;
    input.placeholder = 'Сообщение'; input.maxLength = 300; input.autocomplete = 'off';
    const show = (d) => {
      if (!d.messages) { err.textContent = d.error || 'Не получилось'; return; }
      p.unread = 0; err.textContent = '';
      const top = d.messages.at(-1)?.id || 0;
      if (top === last) return;
      last = top;
      log.replaceChildren(...(d.messages.length ? d.messages.map((m) => el('div', m.mine ? 'msg mine' : 'msg', m.text)) : [empty('Напиши первым.')]));
      log.scrollTop = log.scrollHeight;
    };
    const load = async () => { try { show(await (await fetch('/api/profile/chat?nick=' + encodeURIComponent(p.nick))).json()); } catch { err.textContent = 'Сервер не отвечает'; } };
    const f = el('form', 'row', input, el('button', 'b p', 'Отправить'));
    f.onsubmit = async (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      try {
        const d = await (await fetch('/api/profile/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nick: p.nick, text }) })).json();
        show(d); if (!d.messages) input.value = text;
      } catch { err.textContent = 'Сервер не отвечает'; input.value = text; }
    };
    box.append(el('div', 'row', el('h3', '', p.nick), button('Закрыть', () => box.close())), log, err, f);
    box.onclose = () => { clearInterval(timer); box.remove(); draw(); };
    document.body.append(box); box.showModal(); input.focus();
    load(); timer = setInterval(load, 4000);
  }

  // Код для входа в моде: пароль в игре вводить не нужно.
  const connect = () => {
    const out = el('p', '', 'Получи код и введи его в меню мода: нажми на карточку со своим ником.');
    const get = button('Получить код', async () => {
      try {
        const d = await (await fetch('/api/profile/link', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).json();
        out.textContent = d.error || 'Код: ' + d.link + ' — действует ' + d.minutes + ' минут';
      } catch { out.textContent = 'Сервер не отвечает'; }
    });
    return el('div', 'card connect', el('h3', '', 'Подключить мод'), out, get);
  };
  const list = (title, items, none) => [el('h3', '', title + ' ', el('span', 'count', String(items.length))), items.length ? el('div', 'list', ...items) : empty(none)];

  const TABS = {
    view: ['Обзор', () => [head('Обзор', 'Твой аккаунт в цифрах.'), el('div', 'stats',
      wide(stat('Доступ', until() ? 'Подписка' : 'Free')), stat('Действует до', until() ? date(until()) : '—'),
      stat('Компьютеры', data.codes.reduce((n, c) => n + c.devices, 0) || 'Не привязаны'), stat('Конфиги', data.configs.length),
      stat('Друзья', data.friends.length), stat('Приглашены', data.invited), stat('Ключи', data.codes.length), stat('Почта', data.email))]],
    access: ['Доступ', () => [head('Доступ', 'Твой план и активация ключей.'), el('div', 'two',
      card(el('h3', '', 'Текущий план'), el('b', 'big', until() ? 'X1ps skins Universe' : 'X1ps skins Free'),
        el('p', '', until() ? `Все функции открыты до ${date(until())}.` : 'Ключ Universe откроет все функции мода.'),
        el('p', '', `Один ключ работает на ${data.limit} компьютерах. Срок идёт с первого запуска в игре.`), link('Скачать мод →', 'install.html', 'b p')),
      card(el('h3', '', 'Активировать ключ'), el('p', '', 'Добавь ключ в аккаунт, чтобы он не потерялся.'),
        form('X1PS-XXXX-XXXX-XXXX', 'Активировать', 19, (code) => send('key', { code })),
        link('Купить или продлить →', 'pricing.html', 'b'),
        ...list('Мои ключи', data.codes.map((c) => el('div', 'item', el('b', '', c.code),
          el('span', '', c.status === 'Активен' ? `до ${date(c.until)}` : `${c.status} · ${c.days} дн.`), el('span', 'acts', copy(c.code)))), 'Ключей пока нет.')))]],
    friends: ['Друзья', () => [head('Друзья', 'Добавляй по нику, смотри, кто в сети, и переписывайся.'), el('div', 'two eq',
      card(form('Ник друга', 'Добавить', 16, (nick) => send('friend', { nick })),
        ...list('Твои друзья', data.friends.map(pal), 'Добавь друга по нику.')),
      card(...list('Входящие заявки', data.incoming.map((p) => person(p, button('Принять', () => send('friend', { nick: p.nick }), 'b p'),
          button('Отклонить', () => send('unfriend', { nick: p.nick })))), 'Новых заявок нет.'),
        ...list('Отправленные заявки', data.outgoing.map((p) => person(p, button('Отменить', () => send('unfriend', { nick: p.nick })))), 'Отправленных заявок нет.'), connect()))]],
    invite: ['Приглашения', () => {
      const url = `${location.origin}/?register=1&ref=${data.ref}`;
      return [head('Приглашения', 'Отправь другу свою ссылку.'), card(el('h3', '', 'Твоя ссылка'), el('div', 'row', el('code', '', url), copy(url)),
        stat('Зарегистрировались по ссылке', data.invited))];
    }],
    configs: ['Конфиги', () => [head('Конфиги', 'Конфиги, которыми ты поделился из мода.'), card(
      ...list('Твои конфиги', data.configs.map((c) => el('div', 'item', el('b', '', c.name || 'Без названия'), el('span', '', `${c.id} · ${date(c.created)}`),
        el('span', 'acts', copy(c.id),
          button('Переименовать', () => { const name = prompt('Новое название', c.name); if (name !== null) send('rename', { id: c.id, name }); }),
          button('Удалить', () => { if (confirm(`Удалить конфиг «${c.name || c.id}»?`)) send('remove', { id: c.id }); })))),
        'Пока пусто. Поделись конфигом в моде, и он появится здесь, если ключ этого компьютера добавлен в аккаунт.'))]],
  };

  // Маленькое окно: выйти случайно нельзя.
  function leave() {
    const box = el('dialog', 'ask', el('h3', '', 'Выйти из аккаунта?'), el('p', '', 'Чтобы вернуться, нужно войти снова.'));
    box.append(el('div', 'row', button('Отмена', () => box.close()), button('Выйти', async (b) => {
      b.disabled = true;
      await fetch('/api/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      location.reload();
    }, 'b p')));
    box.onclose = () => box.remove();
    box.onclick = (e) => { if (e.target === box) box.close(); };
    document.body.append(box); box.showModal();
  }

  function draw() {
    if (!TABS[tab]) tab = 'view';
    const banner = el('div', 'banner', button('Сменить баннер', () => pick('banner', 1200, 320), 'b swapb'),
      el('div', 'who', face(data, 'ava'), el('div', '', el('h1', '', data.nick),
        el('div', 'tags', el('span', '', 'Пользователь'), el('span', '', data.tag), el('span', 'green', 'Аккаунт X1ps')),
        el('small', '', 'В X1ps с ', el('b', '', date(data.created)), ' · ', button('Изменить фото', () => pick('avatar', 128, 128), 'txt')))));
    if (data.banner) { banner.style.backgroundImage = `linear-gradient(#0a090f33,#0a090fd9),url(${data.banner})`; }
    const bar = el('nav', 'ptabs', ...Object.entries(TABS).map(([id, [name]]) =>
      button(name, () => { tab = id; note = ''; history.replaceState(null, '', '#' + id); draw(); }, id === tab ? 'on' : '')),
      button('Выйти', leave, 'out'));
    root.replaceChildren(banner, bar, el('output', 'err', note), ...TABS[tab][1]());
    if (shown !== tab) appear();
    shown = tab;
  }

  document.querySelectorAll('[data-open]').forEach((b) => { b.onclick = () => window.x1ps.show(b.dataset.open); });
  window.x1ps.me.then(async (user) => {
    if (user.nick) {
      try { data = await (await fetch('/api/profile')).json(); } catch { data = null; }
    }
    if (!data?.nick) { guest.hidden = false; return; }
    root.hidden = false;
    draw();
  });
})();
