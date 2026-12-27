// Появление блоков при прокрутке и подсветка карточек под курсором.
(() => {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window)) return;
  const ease = 'cubic-bezier(.2,.75,.25,1)';
  const items = document.querySelectorAll('header > :not([hidden]), h2:not(.box h2), .sub, .k, .box, .faq details, .links > *, .steps li, .panel, main section > .b');
  const show = new IntersectionObserver((entries) => {
    let n = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      show.unobserve(target);
      const delay = Math.min(n++, 5) * 60;
      // fill: backwards держит блок невидимым до его очереди; после анимации стили снова обычные.
      target.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }],
        { duration: 500, delay, easing: ease, fill: 'backwards' });
      target.style.opacity = '';
      target.querySelectorAll('.items > *, .armor > *, .rows > div, .chat > div').forEach((el, i) => {
        el.animate([{ opacity: 0, scale: .8 }, { opacity: 1, scale: 1 }],
          { duration: 450, delay: delay + 250 + i * (el.parentElement.classList.contains('chat') ? 700 : 55), easing: ease, fill: 'backwards' });
      });
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  items.forEach((el) => { el.style.opacity = '0'; show.observe(el); });

  // Пятно света на карточке идёт за курсором.
  addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.k, .box, .faq details, .links a, .panel');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--x', `${e.clientX - r.left}px`);
    card.style.setProperty('--y', `${e.clientY - r.top}px`);
  }, { passive: true });
})();

// Бесплатное время: строчка на главной и в ценах, 16 января пропадает сама.
(() => {
  const head = document.querySelector('header .p[download], header.ph');
  if (Date.now() >= Date.parse('2027-01-16T00:00:00+05:00') || !/(\/|index|pricing)(\.html)?$/.test(location.pathname)) return;
  const box = head?.closest('header');
  if (!box) return;
  const line = document.createElement('p');
  line.innerHTML = '<span class="soon">До 15 января всё бесплатно</span>';
  line.style.cssText = 'max-width:none;margin:0 0 18px;text-align:center';
  box.querySelector('h1').before(line);
})();
