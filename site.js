// Notareta · site v2: a demonstração do topo, a contagem de dias e as revelações ao rolar.
// Sem rede, sem cookies. Quem pede menos movimento vê tudo no estado final (ver site.css).
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dias até 01/03/2027 (data do Ato Conjunto nº 7 para o Simples).
  const alvo = new Date(2027, 2, 1);
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const dias = Math.round((alvo - hoje) / 86400000);
  const elDias = document.getElementById('dias'), elTexto = document.getElementById('dias-texto');
  if (elDias && dias > 1) {
    elDias.textContent = `Faltam ${dias} dias`;
    elTexto.textContent = 'para as notas de produto do Simples Nacional levarem o IBS e a CBS (1º de março de 2027).';
  }

  // Revelações ao rolar: uma vez só por bloco.
  const alvos = document.querySelectorAll('.datas, .revela');
  if ('IntersectionObserver' in window && !calmo) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
    }), { threshold: 0.35 });
    alvos.forEach((a) => io.observe(a));
  } else alvos.forEach((a) => a.classList.add('visto'));

  // Demonstração: arquivos entram, a leitura varre, os erros são grifados, os números sobem.
  const demo = document.getElementById('demo');
  if (!demo) return;
  const contadores = [...demo.querySelectorAll('[data-contar]')];
  const erros = [...demo.querySelectorAll('tr.erro')];
  const arquivos = [...demo.querySelectorAll('.arquivos li')];
  const final = () => {
    demo.className = 'janela f1 f3 f4';
    erros.forEach((e) => e.classList.add('grifada'));
    contadores.forEach((c) => (c.textContent = c.dataset.contar));
  };
  if (calmo) { final(); return; }

  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const contar = (el, ate, ms) => new Promise((r) => {
    const t0 = performance.now();
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      el.textContent = Math.round(ate * (1 - Math.pow(1 - p, 3)));
      p < 1 ? requestAnimationFrame(passo) : r();
    };
    requestAnimationFrame(passo);
  });

  async function ciclo() {
    demo.className = 'janela';
    erros.forEach((e) => e.classList.remove('grifada'));
    arquivos.forEach((a) => a.classList.remove('lendo'));
    contadores.forEach((c) => (c.textContent = '0'));
    await espera(500);
    demo.classList.add('f1');                       // arquivos caem
    await espera(1000);
    demo.classList.add('f2');                       // leitura varre
    for (const a of arquivos) { a.classList.add('lendo'); await espera(260); a.classList.remove('lendo'); }
    erros[0].classList.add('grifada');
    await espera(600);
    erros[1].classList.add('grifada');
    demo.classList.add('f3');                       // anotação na margem
    await Promise.all(contadores.map((c) => contar(c, Number(c.dataset.contar), 900)));
    demo.classList.add('f4');                       // relatório pronto
    await espera(4200);
    ciclo();
  }

  // Só anima quando o topo está na tela (economiza bateria).
  let rodando = false;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !rodando) { rodando = true; ciclo(); } }).observe(demo);
})();
