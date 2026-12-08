// A história da nota: a seção fica presa na tela e se monta conforme a rolagem.
// Escreve --p (0 a 1) e data-passo (0 a 4) na seção. Quem pede menos movimento vê o estado final, sem prender.
(() => {
  const s = document.querySelector('.historia');
  if (!s) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { s.dataset.passo = '4'; s.style.setProperty('--p', 1); s.classList.add('calma'); return; }
  let pedido = false;
  const medir = () => {
    pedido = false;
    const r = s.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / (total || 1)));
    s.style.setProperty('--p', p.toFixed(4));
    s.dataset.passo = String(Math.min(4, Math.floor(p * 5)));
  };
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(medir); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  medir();
})();
