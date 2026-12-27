// Появление блоков при прокрутке и подсветка карточек под курсором.
(() => {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window)) return;
  const ease = 'cubic-bezier(.2,.75,.25,1)';
  const items = document.querySelectorAll('header > :not([hidden]), .menu, .matte, h2:not(.box h2), .sub, .k, .box, .faq details, .links > *, .steps li, .panel, main section > .b, footer > *, .plans > *, table tr');
  const show = new IntersectionObserver((entries) => {
    let n = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      show.unobserve(target);
      const delay = Math.min(n++, 8) * 80;
      // fill: backwards держит блок невидимым до его очереди; после анимации стили снова обычные.
      target.animate([{ opacity: 0, translate: '0 28px', filter: 'blur(6px)' }, { opacity: 1, translate: '0 0', filter: 'blur(0)' }],
        { duration: 650, delay, easing: ease, fill: 'backwards' });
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
