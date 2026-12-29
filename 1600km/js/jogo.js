'use strict';
/* Laço principal e troca de telas */
const Titulo = {
  nome: 'titulo', t: 0, k: 0, k2: 0, passo(h) { this.t += h; const d = Telas.parte() === 2; if (Arte.tem(PACS[d ? 't2' : 0])) { if (d) this.k2 = min(1, this.k2 + h * 2.4); else this.k = min(1, this.k + h * 2.4); } }, desenha(c) {
    if (Telas.parte() === 2) return Titulo2.desenha(c, this.t, this.k2);
    const t = this.t, y0 = VH * (EMPE ? .7 : .76), cam = { x: 140 + (semMov() ? 0 : t * 5), y: 0, vy: 0 }; c.setTransform(S, 0, 0, S, 0, 0); Fundo.canteiro(c, cam, y0, t);
    c.save(); c.translate(-cam.x, 0); const L = 320 * ceil(VW / 320 + 2), X0 = floor(cam.x / 320) * 320; terreno(c, 'canteiro', { x: X0, w: L, yl: y0 + 20, yr: y0 + 20, b: VH + 60, ld: 1, le: 1 }, { y: 0 }); for (let i = floor(cam.x / 150) - 1; i < (cam.x + VW) / 150 + 1; i++) Enf.capim(c, i * 150 + 60 * fixo(i), y0 + 20, 1, .8 + .4 * fixo(i + 9)); c.restore();
    const X = EMPE ? VW * .56 : VW * .74, Y = y0 + 23, e = EMPE ? 1.5 : 1.62; c.save(); c.translate(X, Y); c.scale(e, e); fig(c, 'picape_carga', 0, -46, 0); sombra(c, 34, .6, 40, .4); const q = resto(t, 3.6) < .13 ? 12 + (resto(t, 2) < 1 ? 0 : 1) : -1; if (q > 0) fig(c, 'tit_parado', q, 38, 0); else { const u = resto(t / 3.4, 1) * 12, i = floor(u); fig(c, 'tit_parado', i, 38, 0); c.globalAlpha = u - i; fig(c, 'tit_parado', (i + 1) % 12, 38, 0); c.globalAlpha = 1; } c.restore();
    for (let i = 0; i < 5; i++) { const u = resto(t * .012 + i * .037, 1), bx = mix(VW * 1.1, -40, u), by = VH * .16 + i % 3 * 9 + sin(t + i) * 3, w = sin(t * 7 + i) * 3; c.strokeStyle = 'rgba(60,50,60,.6)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(bx - 5, by - w); c.quadraticCurveTo(bx - 2, by - 1.6, bx, by); c.quadraticCurveTo(bx + 2, by - 1.6, bx + 5, by - w); c.stroke(); }
    vinheta(c); if (this.k < 1) { c.globalAlpha = 1 - this.k; c.fillStyle = cai(c, 0, 0, 0, VH, '#5fb4d2', [.6, '#fbe3b2'], '#d98a5c'); c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }
  },
};
const TRILHA = ['titulo', 'canteiro', 'noite', 'voo', 'estrada', 'serra', 'canteiro', 'trilha', 'boanoite'];
const Jogo = {
  cena: Titulo, cap: 0, parado: false, ritmo: 1,
  emJogo() { return !!(Jogo.cena && Jogo.cena.jogavel !== 0 && Jogo.cena !== Titulo && !Jogo.parado && $('#painel').hidden); },
  menu() { Jogo.larga(); Jogo.cena = Titulo; Jogo.cap = 0; ALT = 336; mede(); Jogo.fundoTitulo(); Jogo.parado = false; solta(); Aviso(null); Telas.fecha(); Telas.hud(0); Telas.menu(); Som.mare(0); Som.perigo(0); Som.motor(0, 0); Som.ambiente({ vento: .02, aves: .4 }); Som.musica(Telas.parte() === 2 && MUS.titulo2 ? 'titulo2' : 'titulo'); Som.vozes('g', 'f' + (Telas.parte() === 2 ? Parte2.d().cap : D.cap)); setTimeout(() => { if (Jogo.cena === Titulo) Som.buscaVoz('onda').catch(() => { }); }, 6000); Jogo.hist(0); },
  fundoTitulo() { const d = Telas.parte() === 2, q = d ? 't2' : 0, c = d ? Parte2.d().cap : D.cap; Titulo.k = Titulo.k2 = 0; Arte.pede(PACS[q]).then(() => { if (Jogo.cena === Titulo && (Telas.parte() === 2) === d) Arte.fica([...PACS[q], ...(PACS[c] || [])]); }, () => { }); },
  depois(cap) { if (cap > 10) return Parte2.depois(cap); if (cap === 8) return 1; if (cap === 7 && D.pode < 5) return D.pode; return ORDEM[min(ORDEM.length - 1, ORDEM.indexOf(cap) + 1)]; }, // quem joga a trilha dela antes da hora volta para onde estava na história
  larga() { const C = Jogo.cena; if (C && C.sai) C.sai(); },
  hist(n) { if (location.protocol !== 'file:') return; try { if (n && !history.state) history.pushState({ n: 1 }, ''); else if (!n && history.state && !Jogo.saindo) { Jogo.saindo = 1; history.back(); } } catch (e) { } },
  abre(cap) {
    $('#menu').hidden = true; if (Jogo.cena === Titulo) Jogo.cena = { passo() { }, desenha() { }, jogavel: 0 }; Telas.fecha(); Aviso(null); solta(); Jogo.parado = false; Som.perigo(0); Som.mare(0); Som.motor(0, 0); Som.musica(null); Som.busca(musDe(cap)).catch(() => { }); const M = MODO[cap]; M ? Som.vozes('g', 'p2', 'f' + cap) : Som.vozes('g', 'f' + cap);
    Telas.cartaz(cap, () => {
      Jogo.larga(); Arte.fica([...PACS[cap], 'base']); X.setTransform(1, 0, 0, 1, 0, 0); for (const p of PACS[cap]) for (const i of Arte.im[p] || []) X.drawImage(i, 0, 0, 1, 1, 0, 0, 1, 1); // já manda as folhas para a placa de vídeo, com o cartaz na frente
      Jogo.cap = cap; ALT = M ? M.alt : [336, 310, 310, 336, 336, 310, 336, 310, 336][cap]; mede(); if (cap > 10) { Parte2.d().cap = cap; D.parte = 2; } else { if (cap !== 8) D.cap = cap; D.parte = 1; } salva(); _fg.forEach((v, k) => { if (v.ger >= 0) { v.width = v.height = 0; _fg.delete(k); } });
      Jogo.cena = M ? M.cria() : cap === 3 ? new Voo() : cap === 4 ? new Estrada() : cap === 6 ? new Casa() : new Fase(cap); const voa = M ? !!M.voa : cap === 3; $('#pad').classList.toggle('livre', voa || cap === 4 || !!(M && M.livre)); $('#pad').hidden = !!(M && M.semPad); $('#toque').classList.toggle('voo', voa); $('#toque').classList.toggle('leve', !!(M && M.leve)); $('#toque').classList.toggle('centro', !!(M && M.centro)); $('#toque').classList.toggle('canto', !!(M && M.canto)); Telas.hud(M ? !M.semHud : cap !== 6); $('#km').hidden = !!(M && M.semKm); $('#pausa').className = ''; $('#pausa').setAttribute('aria-label', 'Pausar'); Telas.botao(null); $('#conta').hidden = M ? !!M.semConta : cap === 4; $('#cbat').hidden = cap !== 3; for (const [n, v] of [['#cmao', !M && cap !== 7], ['#ccofre', !M && cap !== 7], ['#csem', cap === 7], ['#cflo', cap === 7], ['#cluz', !!M && !M.semLuz], ['#ccon', !!M && !M.semCon], ['#btroca', !!(M && M.dois)]]) $(n).hidden = !v; $('#bacao').classList.remove('conect'); $('#bpulo').hidden = cap === 4 || !!(M && M.semPulo); $('#bpulo').textContent = M && M.pulo ? M.pulo : voa ? 'Subir' : 'Pular'; Jogo.hist(1);
      Som.musica(musDe(cap)); Som.ambiente(M ? M.amb || {} : [{}, { vento: .03, aves: .5 }, { vento: .02, grilo: 1 }, { vento: .05, aves: .3 }, { vento: .02 }, { vento: .035, aves: 1 }, { vento: .02, aves: .7 }, { vento: .04, aves: 1 }, { vento: .015, grilo: .7 }][cap]); Jogo.placar(1);
      const seg = Jogo.depois(cap); if (cap !== 6 && seg !== cap) setTimeout(() => { if (Jogo.cap === cap) { Arte.pede(PACS[seg]).catch(() => { }); Som.busca(musDe(seg)).catch(() => { }); Som.buscaVoz('f' + seg).catch(() => { }); if (cap === 5) Som.busca('final').catch(() => { }); if (cap === 2) Som.busca('voo').catch(() => { }); } }, 9000); // já vai buscando a próxima
    });
  },
  onda() { Arte.pede(PACS[9]).catch(() => { }); $('#menu').hidden = true; Telas.hud(0); Jogo.larga(); ALT = 336; mede(); Jogo.cena = new Onda(); Telas.fecha(); Jogo.cap = 9; Jogo.parado = false; Som.vozes('onda'); Som.musica('onda'); Som.ambiente({ agua: .1 }); Jogo.hist(1); },
  pausa(v) { if (v && Jogo.cap === 9) return Jogo.menu(); if (v && !Jogo.emJogo()) return; Jogo.parado = v; solta(); if (v) { Som.pausa(1); Telas.pausa(); } else { Telas.fecha(); Som.pausa(0); } },
  fimDeFase(F, extra, fotos) {
    Som.toca(F.cap === 1 ? 'sirene' : 'fim'); treme(30); F.trava = 99; const n = F.mao; F.mao = 0; F.guardou += n; if (F.cap !== 4) D.cofre[F.cap] = max(D.cofre[F.cap] || 0, F.guardou); D.pode = max(D.pode, F.cap + 1); D.cap = Jogo.depois(F.cap); salva();
    const linhas = F.cap === 4 ? [] : [['No cofre', `${F.guardou} tijolos`]]; if (F.folhasAqui !== undefined && F.cap !== 4) linhas.push(['Páginas', `${F.folhasAqui} de 3 encontradas`]); if (F.cap === 1) linhas.push(['Ocorrência', F.quedas ? `${F.quedas} ${F.quedas > 1 ? 'tombos' : 'tombo'}. Levantou em todos.` : 'Nenhum tombo. A técnica de segurança aprova.']);
    if (F.cap === 2) linhas.push(['Ocorrência', F.mordidas ? `Mordeu a isca ${F.mordidas}×. Levantou e seguiu.` : 'Nenhuma isca mordida.']); if (F.cap === 5) linhas.push(['Buquê', `${F.flores} girassóis`]); if (extra) linhas.push(...extra);
    setTimeout(() => { if (Jogo.cena !== F) return; Telas.hud(0); Aviso(0); Telas.rdo(F.cap, { linhas, fotos }); }, F.cap === 1 ? 900 : 700);
  },
  fimDela(F) { // fim da trilha dela
    Som.toca('fim'); treme(30); F.trava = 1e9; D.flores = max(D.flores || 0, F.guardou); D.cap = Jogo.depois(7); salva(); const n = F.guardou;
    setTimeout(() => {
      if (Jogo.cena !== F) return; Telas.hud(0); Aviso(0); Telas.diario(7, { titulo: 'Diário', selo: 'Florido', botao: D.cap === 5 ? 'Próxima fase' : 'Ir para a história', legenda: 'O caminho agora', linhas: [['Plantados', `${n} girassóis`], ['Áudios', `${F.recados} de ${F.totalRecados} enviados`], ['Companhia', 'Um beija-flor'], ['Clima', 'Sol, névoa e vento a favor'], ['Ocorrência', F.quedas ? `${F.quedas} ${F.quedas > 1 ? 'tombos' : 'tombo'}. Abriu a sombrinha e tentou de novo.` : 'Nenhum tombo. A mãe avisou da sombrinha.']],
        desenha(g, t) { g.save(); g.beginPath(); g.roundRect(0, 0, 300, 165, 8); g.clip(); g.fillStyle = cai(g, 0, 0, 0, 130, '#8fd0ea', [.7, '#ffe9cf'], '#ffd3b0'); g.fillRect(0, 0, 300, 165); const im = Arte.im.bg_mata && Arte.im.bg_mata[0]; if (im) { const W = FAIXA.bg_mata[0] * .5, H = FAIXA.bg_mata[1] * .5; for (let x = -resto(t * 4, W); x < 300; x += W) g.drawImage(im, x, 128 - H, W, H); } g.fillStyle = cai(g, 0, 118, 0, 165, '#6fb24e', '#3f8a44'); g.fillRect(0, 122, 300, 43); const m = min(26, ceil(n / 4)); for (let r = 0; r < 2; r++) for (let i = r; i < m; i += 2) { const u = mola(lim(t * 2.4 - i * .09)), x = 14 + (i + .5) * 272 / max(8, m); if (u > .03 && !(r && abs(x - 150) < 24)) Enf.girassol(g, x, 134 + r * 20 + 4 * fixo(i), t, u * (.72 + .2 * r + .18 * fixo(i * 3))); } sombra(g, 150, 156, 44, .4); pessoa(g, ALICIA, 'acena', t / .95, { x: 150, y: 156 }); g.restore(); } });
    }, 700);
  },
  placar(ja) {
    const F = Jogo.cena; if (!F || $('#hud').hidden) return; if (F.placar) return F.placar(); if (!(F instanceof Fase)) return; Telas.conta(F.mao, '#nmao'); Telas.conta(F.guardou, '#ncofre'); if (F.cap === 5) { const m = max(0, round(F.metros * (1 - lim((F.J.x + 30) / 4860)))); Telas.km('Alicia', F.chegou ? '0 m' : m + ' m', 'marrom'); } else if (F.cap === 7) { Telas.conta(F.mao, '#nsem'); Telas.conta(F.guardou, '#nflo'); const m = ceil(38 * (1 - lim((F.J.x + 1190) / 5900))); Telas.km('Edson', F.bz ? 'chegou' : max(1, m) + ' km'); } else Telas.km('Alicia', '1.600 km');
    if (F.mare) Telas.botao(F.mare.puxa ? 'Segura' : 'Solta', 1); else Telas.botao(F.perto ? F.perto.rot : null, F.perto && F.perto.rot === 'Assentar');
  },
  volta() { // botão voltar do celular
    if (Jogo.cena === Titulo) { if (!$('#painel').hidden) Telas.fecha(); return; } if (Jogo.emJogo() && Jogo.cap !== 9 && Jogo.cap !== 6) { Jogo.pausa(true); try { history.pushState({ n: 1 }, ''); } catch (e) { } } else Jogo.menu();
  },
};
let _ant = 0, _ac = 0, _lentos = 0, _q = 0; const PASSO = 1 / 120;
function quadro(ms) {
  requestAnimationFrame(quadro); const t = ms / 1000, dt = min(.05, max(0, t - _ant)); _ant = t; if (Jogo.robo) return; const C = Jogo.cena; if (!C) return; const a = performance.now();
  if (!Jogo.parado && !Jogo.espera && !document.hidden) { _ac += dt; let n = 0; while (_ac >= PASSO && n < 7) { C.passo(PASSO); _ac -= PASSO; n++; } if (n >= 7) _ac = 0; passaAvisos(dt); }
  if (!Jogo.parado || !C.desenhado) { C.desenha(X); if (++_q % 4 === 0) Jogo.placar(); }
  const b = performance.now() - a; if (!Jogo.parado && !Jogo.espera && (b > 15 || dt > .042 || (dt > .024 && b > 9))) _lentos++; else _lentos = max(0, _lentos - .4); if (_lentos > 50 && QUALI > 6e5) { QUALI *= .72; _lentos = 0; mede(); } // aparelho lento: desenha menor. 30 quadros por segundo com folga (economia de bateria) não conta
}
function comeca(d) {
  le(); if (d && d.D) D = novo({ ...PADRAO, ...d.D }); mede(); Telas.liga(); ligaToque(); const muda = () => { mede(); if (Jogo.cena && Jogo.cena.mira && !Jogo.parado) Jogo.cena.mira(1); if (Jogo.parado && Jogo.cena) Jogo.cena.desenha(X); }; addEventListener('resize', muda); addEventListener('orientationchange', () => { for (const t of [120, 400, 900]) setTimeout(muda, t); });
  addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { if (Jogo.parado) Jogo.pausa(false); else if (Jogo.emJogo() && Jogo.cap !== 9 && Jogo.cap !== 6) Jogo.pausa(true); else if (Jogo.cena === Titulo && !$('#painel').hidden) Telas.fecha(); } });
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, () => Som.liga(), { passive: true, capture: true }); // o iPhone só libera o som quando o dedo sai da tela
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Jogo.emJogo() && Jogo.cap !== 9 && Jogo.cap !== 6) Jogo.pausa(true); else Som.pausa(1); } else if (!Jogo.parado) Som.pausa(0); });
  addEventListener('popstate', () => { if (Jogo.saindo) Jogo.saindo = 0; else Jogo.volta(); }); const vai = () => { Jogo.menu(); requestAnimationFrame(quadro); }; Promise.race([Promise.all([document.fonts.load('800 20px "Fira Placa"'), document.fonts.load('500 16px "Fira Placa"')]), new Promise(r => setTimeout(r, 1200))]).then(vai, vai);
  try { window.claude?.hot?.snapshot(() => ({ D })); } catch (e) { }
}
if (window.claude?.hot?.ready) window.claude.hot.ready(comeca); else comeca(window.claude?.hot?.data ?? {});
