/* Harit Vasudha — shared behaviour: mobile nav, reveal-on-scroll, impact counters, photo lightbox */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initDropdown();
  initReveal();
  initImpactCounters();
  initLightbox();
});

function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;
  const closeMenu = () => { links.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  links.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', (e) => {
    if (links.classList.contains('is-open') && !links.contains(e.target) && !toggle.contains(e.target)) closeMenu();
  });
}

function initReveal() {
  const targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  targets.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(16px)';
    el.style.transition = 'opacity .6s ease, transform .6s ease';
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.style.opacity = '1';
        en.target.style.transform = 'translateY(0)';
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.15 });
  targets.forEach((el) => io.observe(el));
}

/* Impact numbers live in impact/index.html as plain text (so search engines and AI
   crawlers can read them). This only adds a count-up animation on top. */
function initImpactCounters() {
  const root = document.querySelector('[data-impact-root]');
  if (!root) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelectorAll('[data-counter]').forEach((el) => {
    const suffix = el.getAttribute('data-suffix') || '';
    const target = parseFloat(el.textContent);
    const decimals = ((el.textContent.match(/\.(\d+)/) || [])[1] || '').length;
    if (!target) return;
    const start = performance.now();
    const duration = 900;
    (function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = (p * target).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  });
}

function initLightbox() {
  const imgs = document.querySelectorAll('.timeline-photos img');
  if (!imgs.length) return;
  const box = document.createElement('div');
  box.className = 'photo-lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Photo preview');
  box.hidden = true;
  box.innerHTML = '<img alt="">';
  document.body.appendChild(box);
  const close = () => { box.hidden = true; };
  box.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  imgs.forEach((img) => img.addEventListener('click', () => {
    const big = box.querySelector('img');
    big.src = img.src; big.alt = img.alt;
    box.hidden = false;
  }));
}

function initDropdown() {
  document.querySelectorAll('.has-dropdown').forEach((item) => {
    const btn = item.querySelector('.dropdown-toggle');
    if (!btn) return;
    const close = () => { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => { if (!item.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  });
}
