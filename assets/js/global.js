// ══════════════════════════════════════════════════
// global.js — Scripts compartilhados por todas as páginas
// DarkPlay · Meu Espaço Favorito
// ══════════════════════════════════════════════════

// ── Navbar: hambúrguer (mobile) ──
const navToggle   = document.querySelector('.nav-toggle');
const navLinks    = document.querySelector('.nav-links');
const navLinkItems = document.querySelectorAll('.nav-links a');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navLinks.classList.toggle('open');
    navToggle.classList.toggle('nav-open');
  });

  navLinkItems.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// ── Navbar: marca o link da página atual como ativo ──
(function markActiveLink() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href').split('/').pop();
    if (href === current) link.classList.add('active');
  });
})();

// ── Scroll reveal ──
(function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.hero-content, .section-inner, .card, .form-wrap'
  );

  // Garanta que as imagens da galeria permaneçam sempre visíveis
  // e não sejam controladas pelo sistema de "scroll reveal".
  document.querySelectorAll('.gallery-grid img').forEach(img => {
    img.classList.remove('scroll-reveal', 'visible');
  });

  targets.forEach(el => el.classList.add('scroll-reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.intersectionRatio > 0.08) {
        entry.target.classList.add('visible');
      } else {
        entry.target.classList.remove('visible');
      }
    });
  }, { threshold: [0.08, 0.2, 0.4], rootMargin: '0px 0px -20% 0px' });

  targets.forEach(el => observer.observe(el));
})();
