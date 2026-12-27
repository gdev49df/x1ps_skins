// Окно входа и регистрации. Аккаунты живут на воркере.
(() => {
  const logo = document.querySelector('.brand .logo').outerHTML;
  const field = (name, label, type, hint, auto, max) => `<label>${label}<span><input name="${name}" type="${type}" placeholder="${hint}"
    autocomplete="${auto}" maxlength="${max}" required>${type === 'password' ? '<button type="button" class="eye" aria-label="Показать пароль"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button>' : ''}</span></label>`;
  const box = document.createElement('dialog');
  box.className = 'auth';
  document.body.append(box);
  let mode = 'register';

  function draw() {
    const reg = mode === 'register';
    box.innerHTML = `<button class="x" aria-label="Закрыть">×</button>${logo}
      <h3>${reg ? 'Добро пожаловать в X1ps skins.' : 'С возвращением.'}</h3>
      <p>${reg ? 'Уже есть аккаунт?' : 'Нет аккаунта?'} <button type="button" class="swap">${reg ? 'Войти' : 'Зарегистрироваться'}</button></p>
      <form>${reg
        ? field('nick', 'Ник', 'text', '3–16 символов: латиница, цифры, _', 'username', 16) + field('email', 'Почта', 'email', 'Для входа', 'email', 254) +
          field('password', 'Пароль', 'password', 'Минимум 8 символов', 'new-password', 100) + field('again', 'Повторите пароль', 'password', 'Ещё раз пароль', 'new-password', 100)
        : field('login', 'Ник или почта', 'text', 'Введите ник или почту', 'username', 254) + field('password', 'Пароль', 'password', 'Введите пароль', 'current-password', 100)}
      <output class="err"></output><button class="b">${reg ? 'Создать аккаунт' : 'Войти'} →</button></form>
      <div class="or">или</div><div class="soc"><button class="b" disabled>Google · скоро</button><button class="b" disabled>Discord · скоро</button></div>
      <small>Аккаунт бесплатный. Он не заменяет аккаунт Microsoft и Minecraft.</small>`;
    box.querySelector('.x').onclick = () => box.close();
    box.querySelector('.swap').onclick = () => { mode = reg ? 'login' : 'register'; draw(); };
    box.querySelectorAll('.eye').forEach((b) => { b.onclick = () => { const i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; }; });
    box.querySelector('form').onsubmit = async (e) => {
      e.preventDefault();
      const form = e.target, out = form.querySelector('.err'), send = form.querySelector('.b');
      const data = Object.fromEntries(new FormData(form));
      if (reg && data.password !== data.again) { out.textContent = 'Пароли не совпадают'; return; }
      delete data.again;
      send.disabled = true; out.textContent = '';
      try {
        const r = await fetch('/api/' + mode, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        const d = await r.json();
        if (d.nick) { location.href = 'profile.html'; return; }
        out.textContent = d.error || 'Не получилось, попробуйте позже';
      } catch { out.textContent = 'Сервер не отвечает, попробуйте позже'; }
      send.disabled = false;
    };
  }

  const show = (m) => { mode = m; draw(); box.showModal(); };
  const links = document.querySelectorAll('[data-auth]');
  links.forEach((a) => { a.onclick = (e) => { e.preventDefault(); show(a.dataset.auth); }; });
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });

  // Уже вошли: в шапке ник, на странице профиля аккаунт и покупки.
  (async () => {
    let me = {};
    try { me = await (await fetch('/api/me')).json(); } catch { /* без воркера остаёмся гостем */ }
    const panel = document.getElementById('account');
    if (!me.nick) {
      if (panel) { panel.hidden = false; panel.querySelector('button').onclick = () => show('login'); }
      return;
    }
    const [enter, join] = links;
    enter.textContent = me.nick; enter.onclick = null;
    join.textContent = 'Купить →'; join.href = 'pricing.html'; join.onclick = null;
    if (!panel) return;
    panel.textContent = '';
    const add = (tag, text, cls) => { const el = document.createElement(tag); el.textContent = text; if (cls) el.className = cls; panel.append(el); return el; };
    add('h3', me.nick); add('small', me.email);
    const list = add('div', '', 'info');
    for (const c of me.codes || []) {
      const row = document.createElement('div'), code = document.createElement('b'), status = document.createElement('span');
      code.textContent = c.code; status.textContent = c.status; row.append(code, status); list.append(row);
    }
    if (!list.children.length) add('small', 'Покупок пока нет.');
    add('button', 'Выйти', 'b').onclick = async () => {
      await fetch('/api/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      location.reload();
    };
    panel.hidden = false;
  })();
})();
