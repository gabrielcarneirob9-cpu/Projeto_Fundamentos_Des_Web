// ══════════════════════════════════════════════════
// index.js — Scripts exclusivos da página inicial
// Depende de: global.js
// ══════════════════════════════════════════════════

// ── Scroll suave para o topo ao clicar em #inicio ──
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', (event) => {
    const href = link.getAttribute('href');
    if (href === '#inicio') {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
});
