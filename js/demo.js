// Живое демо на главной: повторяет меню мода.
(() => {
  const root = document.getElementById('mc');
  if (!root || typeof D === 'undefined') return;
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return e; };
  const click = (e, run) => { e.onclick = (ev) => { ev.stopPropagation(); run(); draw(); }; return e; };
  const btn = (cls, ...kids) => { const b = el('button', cls, ...kids); b.type = 'button'; return b; };
  const ICONS = {
    sword: 'M14 2v3l-7 7-3-3 7-7zM3 8l5 5M5 11l-3 3', apple: 'M8 5C5.5 3.4 2 4.6 2 8.6 2 12 4.4 14.6 6.2 14.6c1 0 1.2-.6 1.8-.6s.8.6 1.8.6c1.8 0 4.2-2.6 4.2-6 0-4-3.500-5.200-6-3.600zM8 5l.6-3.400',
    talisman: 'M8 1.400 13.600 5v6L8 14.600 2.400 11V5zM6.500 8h3', sphere: 'M8 1.200 14 4.600v6.800L8 14.800 2 11.400V4.600zM2 4.600 8 8l6-3.400M8 8v6.800',
    fire: 'M8.400 1.400c.6 3 4.600 4.600 4.600 8.600 0 3-2.200 4.600-5 4.600s-5-1.600-5-4.400c0-2 1-3.200 2-4.200.200 1.400.800 2 1.600 2.400-.200-3 .200-5.400 1.800-7z',
    cross: 'M8 1v4M8 11v4M1 8h4M11 8h4', gear: 'M8 5.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5zM8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.500 1.500M11.500 11.500 13 13M13 3l-1.500 1.500M4.500 11.500 3 13',
    search: 'M6.200 2a4.200 4.200 0 100 8.500 4.200 4.200 0 000-8.500zM9.500 9.500 14 14', pen: 'M2 14l1-3.600 8-8L13.600 5l-8 8zM9.400 4 12 6.600', folder: 'M1.600 13.400V3h4.600l1.600 2h6.600v8.400z',
  };
  const icon = (name) => { const s = el('span', 'mci'); s.innerHTML = `<svg viewBox="0 0 16 16"><path d="${ICONS[name]}"/></svg>`; return s; };

  const pick = (list, test) => list.filter(([n]) => test(n));
  const mace = (n) => /mace|bylava|булава/i.test(n);
  const trap = (n) => /trapka/i.test(n);
  const one = (names, data) => names.map((n, i) => ({ name: n, items: [data[i]].filter(Boolean) }));
  const spheres = ['Хаос', 'Арес', 'Бестия', 'Афина', 'Гидра', 'Эрида', 'Сатир', 'Икар', 'Титан'];
  const talismans = ['Крушитель', 'Каратель', 'Мрак', 'Тиран', 'Раздор', 'Вихрь', 'Ярость', 'Демон'];
  const talisman = (n) => (D['Талисманы'] || []).filter(([x]) => x.slice(0, 4).toLowerCase() === n.slice(0, 4).toLowerCase());
  const MENU = [
    { name: 'Оружие', icon: 'sword', tabs: [{ name: 'Меч', items: pick(D['Оружие'], (n) => !mace(n)) }, { name: 'Булава', items: pick(D['Оружие'], mace) }] },
    { name: 'Расходники', icon: 'apple', tabs: [{ name: 'Яблоко', items: pick(D['Расходники'], (n) => !trap(n)) }, { name: 'Трапка', items: pick(D['Расходники'], trap) }, { name: 'Чарка' }, { name: 'Перка' }, { name: 'Хорус' }, { name: 'Морковка' }, { name: 'Зелья' }] },
    { name: 'Талисманы', icon: 'talisman', chips: true, tabs: talismans.map((n) => ({ name: n, items: talisman(n) })) },
    { name: 'Сферы', icon: 'sphere', chips: true, tabs: one(spheres, D['Сферы'] || []) },
    { name: 'Мир', icon: 'fire', tabs: [{ name: 'Огонь', view: 'fire' }, { name: 'Блеск чар', view: 'glint' }, { name: 'Большие предметы', view: 'big' }, { name: 'Звуки', items: D['Звуки'], sound: true }] },
    { name: 'Экран', icon: 'cross', tabs: [{ name: 'Прицел', view: 'cross' }, { name: 'Руки', view: 'hands' }, { name: 'Инвентарь' }, { name: 'Шрифты' }, { name: 'Боссбары', items: D['Боссбары'], wide: true }] },
    { name: 'Настройки', icon: 'gear', tabs: [{ name: 'Конфиги', view: 'configs' }, { name: 'Внешний вид', view: 'look' }, { name: 'Авторы', view: 'authors' }] },
  ];
  let menu = 0, tab = 0, query = '', power = true, matte = 35, scale = 1, plan = false;
  const chosen = {}, flags = {}, values = {};
  const flag = (key, start = false) => (key in flags ? flags[key] : start);
  const toggle = (key, start) => click(el('i', 'tg' + (flag(key, start) ? ' on' : '')), () => { flags[key] = !flag(key, start); });
  const range = (key, start, out) => {
    const input = el('input'); input.type = 'range'; input.min = 0; input.max = 100; input.value = key in values ? values[key] : start;
    const shown = el('b', '', input.value + '%');
    input.oninput = () => { values[key] = +input.value; shown.textContent = input.value + '%'; if (out) out(+input.value); };
    return el('span', 'rg', input, shown);
  };
  const row = (title, ...right) => el('div', 'pn row', el('b', '', title), el('span', 'end', ...right));

  function card(key, i, name, about, src, extra = '') {
    const on = (chosen[key] || 0) === i;
    let art = el('span', 'mcnone', i ? '♪' : '⊘');
    if (src && src[0] === '#') { art = el('i', 'orb'); art.style.background = `radial-gradient(circle at 34% 30%,#fff,${src} 38%,#14101f)`; }
    else if (src) { art = el('img'); art.src = src; art.alt = ''; }
    return click(btn('cd' + (on ? ' on' : '') + extra, el('i', 'tg' + (on ? ' on' : '')), el('span', 'art', art), el('b', '', name), el('small', '', about)), () => { chosen[key] = i; });
  }
  const items = (key, list, wide) => el('div', 'grid',
    card(key, 0, 'Стандартный', 'Оригинал игры', ''),
    ...(list || []).map(([n, src], i) => card(key, i + 1, n, 'Пак с сайта', src, wide ? ' wide' : '')));

  const VIEWS = {
    fire: () => [el('div', 'pn colors', ...['#ff5a3c', '#ffd23c', '#4ade80', '#2fd9d0', '#3d8bff', '#a855f7', '#f472b6', '#f3f3f6'].map((c) => {
      const b = click(btn('dot' + (flags.fire === c ? ' on' : '')), () => { flags.fire = c; }); b.style.background = c; return b; })), row('Включено', toggle('fireOn', true))],
    glint: () => [row('Блеск чар', toggle('glint', true)), row('Отключить тошноту', toggle('nausea'))],
    big: () => [...['Эндер-перл', 'Плод хоруса', 'Золотое яблоко', 'Зачарованное яблоко'].map((n) => row(n, toggle('big' + n))), row('Размер в руке', range('big', 60))],
    hands: () => ['Размер руки', 'Правее', 'Выше', 'Ближе', 'Скорость удара'].map((n) => row(n, range(n, 50))),
    cross: () => [el('div', 'crosses', ...['⊘', '+', '✚', '•', '▪', '✕', '○', '◎', '□', '◇', '⌃', '♥'].map((s, i) => click(btn('pn' + ((chosen.cross || 0) === i ? ' sel' : ''), s), () => { chosen.cross = i; })))],
    look: () => [row('Матовость', range('matte', matte, (v) => { matte = v; root.style.setProperty('--matte', v / 100); })),
      row('Масштаб', ...[80, 90, 100, 115, 130].map((v) => click(btn('chip' + ((values.size || 100) === v ? ' sel' : ''), v + '%'), () => { values.size = v; })))],
    configs: () => [el('div', 'two2', el('div', 'pn box2', el('small', '', 'Новый конфиг'), el('span', 'field', 'Конфиг 1')), el('div', 'pn box2', el('small', '', 'Импорт по коду'), el('span', 'field', 'X1PS-XXXX-XXXX'))),
      el('p', 'hint', 'Конфиги сохраняются в моде и передаются другу по коду.')],
    authors: () => [el('div', 'pn people', ...[['x1ps__', 'ddwwks', 'Разработка мода, стиль и концепция'], ['5S5', 'tafig', 'Идея разработки']].map(([n, tg, about]) => {
      const a = el('a', 'pn open', 'Открыть'); a.href = 'https://t.me/' + tg; a.target = '_blank'; a.rel = 'noopener';
      return el('div', '', el('b', '', n), el('small', '', `${about}. Телеграм t.me/${tg}`), a); })),
      el('span', 'rights', 'Все права защищены 2026–2027')],
  };

  function draw() {
    const scroll = root.querySelector('.body')?.scrollTop || 0;
    const m = MENU[menu], t = m.tabs[Math.min(tab, m.tabs.length - 1)];
    const used = Object.values(chosen).filter(Boolean).length;
    const logo = document.querySelector('.bar .logo').cloneNode(true);
    const side = el('div', 'pn side', el('div', 'brandx', logo, el('b', '', 'X1ps skins')),
      ...MENU.map((x, i) => click(btn('mi' + (i === menu && !plan && !query ? ' sel' : ''), icon(x.icon), el('span', '', x.name)), () => { menu = i; tab = 0; plan = false; query = ''; })),
      el('div', 'grow'),
      m.tabs && !m.chips && menu < 2 ? el('span', 'pn draw', icon('pen'), el('span', '', 'Создать скин')) : null,
      click(btn('pn user' + (plan ? ' sel' : ''), el('i', '', 'P'), el('span', '', el('b', '', 'Player'), el('small', '', `Бесплатно: ${Math.min(5, used)} из 5`))), () => { plan = true; query = ''; }));
    const input = el('input'); input.id = 'q'; input.placeholder = 'Поиск'; input.value = query; input.setAttribute('aria-label', 'Поиск');
    input.oninput = () => { query = input.value; draw(); const q = root.querySelector('#q'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); };
    const top = el('div', 'pn top', icon(query ? 'search' : plan ? 'talisman' : m.icon), el('strong', '', query ? 'Поиск' : plan ? 'Подписка' : m.name),
      el('label', 'find', icon('search'), input), el('span', 'pn key', 'Правый Shift'), click(el('i', 'tg' + (power ? ' on' : '')), () => { power = !power; }));
    const body = el('div', 'body');
    let bar = null;
    if (query) {
      const q = query.toLowerCase();
      const found = MENU.flatMap((x) => x.tabs).flatMap((x) => (x.items || []).filter(([n]) => n.toLowerCase().includes(q)));
      body.append(found.length ? items('search', found) : el('p', 'hint', 'Ничего не нашлось'));
    } else if (plan) {
      const buy = el('a', 'pn open', 'Купить на сайте'); buy.href = 'pricing.html';
      body.append(el('div', 'pn who', el('i', '', 'P'), el('span', '', el('b', '', 'Player'), el('small', '', 'Бесплатная версия · 5 скинов на выбор'))),
        el('div', 'pn row', el('b', '', 'Купить подписку'), el('span', 'end', buy)));
    } else {
      bar = el('div', m.chips ? 'chips' : 'tabs', ...m.tabs.map((x, i) => click(btn('pn' + (x === t ? ' sel' : ''), m.chips ? icon(m.icon) : null, el('span', '', x.name)), () => { tab = i; })),
        menu === 6 ? click(btn('pn reset', 'Сбросить настройки'), () => { for (const o of [chosen, flags, values]) for (const k in o) delete o[k]; matte = 35; root.style.setProperty('--matte', 0.35); }) : null);
      if (m.chips) bar.style.gridTemplateColumns = `repeat(${Math.ceil(m.tabs.length / 2)},minmax(0,1fr))`;
      if (t.view) body.append(...VIEWS[t.view]());
      else {
        const key = m.name + t.name;
        body.append(el('div', 'tools', el('span', 'pn', icon('folder'), 'Папка паков')), items(key, t.items, t.wide));
        if (!t.items?.length) body.append(el('p', 'hint', 'Паков для этого раздела пока нет'));
      }
    }
    const win = el('div', 'gw', side, el('div', 'col', top, bar, body));
    root.replaceChildren(win);
    body.scrollTop = scroll;
  }

  // Меню рисуется в тех же размерах, что в игре, и целиком уменьшается под ширину экрана.
  function fit() {
    const narrow = root.clientWidth < 640, w = narrow ? 620 : 1080, h = narrow ? 820 : 690;
    scale = Math.min(1, root.clientWidth / (w * 1.06));
    root.classList.toggle('narrow', narrow);
    root.style.setProperty('--w', w + 'px'); root.style.setProperty('--h', h + 'px'); root.style.setProperty('--k', scale);
    root.style.height = Math.round(h * scale * 1.1) + 'px';
  }
  root.style.setProperty('--matte', matte / 100);
  addEventListener('resize', fit);
  fit(); draw();
})();
