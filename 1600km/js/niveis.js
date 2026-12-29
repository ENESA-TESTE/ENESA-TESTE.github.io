'use strict';
/* As três fases a pé, montadas em ordem, da esquerda para a direita */
const brota = (F, x) => F.brota === undefined ? 1 : max(0, mola(lim(F.brota * 1.7 - abs(x - 4832) / 330))); // na trilha dela os girassóis ainda vão nascer
const Niveis = {}, FLORES = [[4604, -780, .8], [4626, -780, 1], [4650, -780, .84], [4700, -780, .94], [4760, -780, .8], [4868, -780, .9], [4892, -780, 1.05], [4914, -780, .86]], LUGAR = { ic: 'serra', fala: 'A trilha sobe até o alto, e ela já está lá.', nome: 'Mirante', chegada: 'Serra capixaba.',
  cena(o, F) { // o alto da trilha: mirante de madeira com girassóis
    o.enfeite(4700, 5010, -850, -760, c => fig(c, 'final_deck', 0, 4736, -780), .5); for (const [x, h, k] of [[4646, 104, 1], [5060, 128, 0], [5150, 112, 2], [5236, 134, 1]]) o.enfeite(x - 80, x + 80, -780 - h * 1.1, -775, c => Enf.arvore(c, x, -780, h, 'abcd'[k]), -5); for (const [x, k, e] of [[5016, 'azul', 1.1], [5042, 'rosa', .95], [5104, 'azul', 1], [4672, 'rosa', .9]]) o.enfeite(x - 28, x + 28, -812, -775, c => Enf.hortensia(c, x, -779, k, e), 1); for (let i = 0; i < 7; i++) { const x = 4940 + i * 23 + 8 * fixo(i); o.por(V.cenario(x, -780, 12, (c, F) => Enf.girassol(c, x, -779, F.t, (.8 + .3 * fixo(i + 3)) * brota(F, x)), -.4)); }
  } };
function obra(F, tipo, fundo = 420) {
  const o = {
    x: 0, y: 0,
    chao(w, op) { F.bl.push({ x: o.x, w, yl: o.y, yr: o.y, b: o.y + fundo, tipo, ch: 1, ...op }); o.x += w; return o; },
    rampa(w, s, op) { F.bl.push({ x: o.x, w, yl: o.y, yr: o.y - s, b: o.y + fundo, tipo, ch: 1, ...op }); o.x += w; o.y -= s; return o; },
    vao(w) { o.x += w; return o; }, sobe(d) { o.y -= d; return o; }, ir(x, y) { o.x = x; o.y = y; return o; },
    por(e) { F.en.push(e); if (e.ini) e.ini(F); return e; },
    linha(x, y, n, p = 19) { for (let i = 0; i < n; i++) o.por(V.tijolo(x + i * p, y)); return o; },
    arco(x, y, n, w, h) { for (let i = 0; i < n; i++) { const u = n < 2 ? .5 : i / (n - 1); o.por(V.tijolo(x + w * u, y - h * sin(u * PI))); } return o; },
    tabua(x, y, w, op) { F.bl.push({ x, w, yl: y, yr: y, b: y + 6, uma: true, tipo: 'tabua', noite: F.noite, z: -1, ...op }); return o; },
    caixa(x, y, w, h, op) { F.bl.push({ x, w, yl: y - h, yr: y - h, b: y, tipo: 'container', noite: F.noite, ...op }); return o; },
    enfeite(x0, x1, y0, y1, d, z = -3) { F.dz.push({ x0, x1, y0, y1, d, z }); return o; },
    mato(tipo, dens = 1) { for (const b of F.bl) if (b.ch && b.tipo === tipo) for (let x = b.x + 14, i = floor(b.x); x < b.x + b.w - 70; i++, x += (54 + 150 * fixo(i * 1.7)) / dens) { const X = x, u = (X + 34 - b.x) / b.w, y = mix(b.yl, b.yr, u), f = fixo(i) > .5 ? 1 : -1, e = .75 + .4 * fixo(i + 5), seco = tipo === 'canteiro', inc = (b.yr - b.yl) / b.w; o.enfeite(X - 4, X + 72, y - 22, y + 8, c => { c.save(); c.translate(X + 34, y); if (inc) c.rotate(Math.atan(inc)); Enf.capim(c, -34 * f * e, 0, seco, e, f); c.restore(); }, -1.5); } return o; },
    mar(tipo, d = 13) { // água nos vãos, no mesmo nível entre vãos vizinhos
      const g = F.bl.filter(b => b.tipo === tipo && !b.mv).sort((a, b) => a.x - b.x), v = []; let a = g[0]; for (const b of g) { const x = a.x + a.w; if (b.x - x > 12 && b.x - x < 500) v.push({ x, w: b.x - x, y: max(a.yr, b.yl) + d }); if (b.x + b.w > x) a = b; }
      for (let n = 0; n < 4; n++) v.forEach((q, i) => { for (const p of [v[i - 1], v[i + 1]]) if (p && max(p.x, q.x) - min(p.x + p.w, q.x + q.w) < 260) q.y = max(q.y, p.y); }); for (const q of v) (F.lagos = F.lagos || []).push({ x: q.x, w: q.w, y: q.y, h: 900 }) && o.enfeite(q.x - 10, q.x + q.w + 10, q.y - 14, q.y + 900, c => Enf.lago(c, q.x - 9, q.y, q.w + 18, 900, F.t), -6); return o;
    },
    fecha() { const g = F.bl.filter(b => b.ch); for (const a of g) for (const b of g) { if (abs(a.x + a.w - b.x) < .5) { if (b.yl <= a.yr + 1) a.ld = 1; if (a.yr <= b.yl + 1) b.le = 1; if (abs(a.yr - b.yl) <= 1) b.viz = a; } } },
  }; return o;
}
const clarao = (c, x, y0, y1) => { c.globalCompositeOperation = 'lighter'; const d = c.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, 'rgba(255,222,150,.5)'); d.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = d; c.beginPath(); c.moveTo(x - 7, y0); c.lineTo(x + 7, y0); c.lineTo(x + 46, y1); c.lineTo(x - 46, y1); c.fill(); brilho(c, x, y0, 26, '#ffe0a0', .8); c.globalCompositeOperation = 'source-over'; };
/* enfeites */
const Enf = {
  cone(c, x, y) { fig(c, 'cone', 0, x, y); }, tambor(c, x, y, k = 'azul') { fig(c, 'tambor_' + k, 0, x, y); }, sacos(c, x, y) { fig(c, 'sacos', 0, x, y); }, manilha(c, x, y, r = 26) { fig(c, 'manilha', 0, x, y, r / 26); }, carrinho(c, x, y) { fig(c, 'carrinho', 0, x, y); }, poste(c, x, y, h, on) { fig(c, on ? 'poste_sim' : 'poste_nao', 0, x, y, h / 106); },
  quadro(c, x, y, l1, l2, n) { fig(c, 'quadro', 0, x, y); escreve(c, l1, x, y - 69.6, 6.6, '#ffffff'); escreve(c, n, x, y - 53.4, 16, '#1d1a16'); escreve(c, l2, x, y - 39.6, 5.8, '#59605f', 'center', 500); },
  escav(c, x, y, f = 1) { fig(c, 'escav', 0, x, y, 1, f); }, banheiro(c, x, y) { fig(c, 'banheiro', 0, x, y); }, arvore(c, x, y, h, k = 'a', f = 1) { fig(c, 'arv_' + k, 0, x, y + 1, h / 122, f); }, eucalipto(c, x, y, h, k = 'a', f = 1) { fig(c, 'euca_' + k, 0, x, y + 1, h / (k === 'a' ? 176 : 156), f); }, palmeira(c, x, y, h, f = 1) { fig(c, 'palmeira', 0, x, y + 1, h / 118, f); },
  samambaia(c, x, y, e = 1) { fig(c, 'samambaia', 0, x, y, e); }, hortensia(c, x, y, k = 'azul', e = 1) { fig(c, 'hort_' + k, 0, x, y, e); }, cerca(c, x, y) { fig(c, 'cerca', 0, x, y); }, casa(c, x, y) { fig(c, 'casa_serra', 0, x, y); }, igreja(c, x, y) { fig(c, 'igreja', 0, x, y); }, mesa(c, x, y) { fig(c, 'mesa', 0, x, y); }, picape(c, x, y, f = 1, op = {}) { fig(c, op.carga ? 'picape_carga' : 'picape', 0, x, y, 1, f); }, girassol(c, x, y, t, e = 1) { if (e < .03) return; c.save(); c.translate(x, y); c.transform(1, 0, sin(t * 1.3 + x) * .05, 1, 0, 0); fig(c, 'girassol_pe', 0, 0, 0, e, x % 2 ? 1 : -1); c.restore(); }, capim(c, x, y, seco, e = 1, f = 1) { fig(c, seco ? 'capim_seco' : 'capim', 0, x, y + 1, e, f); },
  /* água de lago em 3D: a superfície ondula, a luz passeia lá dentro e as carpas nadam */
  lago(c, x, y, w, h = 90, t = 0, vida = 0) {
    const q = resto(t / 2.6, 1) * 8, i = floor(q), k = suave(q - i), camada = n => { for (let X = floor(x / 160) * 160; X < x + w; X += 160) fig(c, 'agua', n % 8, X, y); }; c.save(); c.beginPath(); c.rect(x, y - 12, w, h + 12); c.clip(); if (h > 86) { c.fillStyle = cai(c, 0, y + 91, 0, y + 260, '#144364', '#0c2a42'); c.fillRect(x, y + 91, w, h - 91); }
    const g = c.globalAlpha; camada(i); if (k > .02) { c.globalAlpha = g * k; camada(i + 1); c.globalAlpha = g; }
    for (let n = 0; n < vida; n++) { const v = .16 + .07 * fixo(n + 3), a = t * v + n * 2.1, m = w / 2 - 34, X = x + w / 2 + sin(a) * m * (.7 + .3 * fixo(n * 5)), Y = y + 24 + 15 * (n % 3) + 5 * sin(t * .6 + n * 2), f = cos(a) > 0 ? 1 : -1, e = (.62 + .3 * fixo(n * 7)) * mix(.35, 1, min(1, abs(cos(a)) * 4)); c.globalAlpha = g * (.74 - .13 * (n % 3)); c.save(); c.translate(X, Y); c.scale(e * f, .62 + .3 * fixo(n * 7)); fig(c, 'carpa', floor(resto(t * (1.1 + .5 * abs(cos(a))) + n * .37, 1) * 8), 0, 0); c.restore(); } c.globalAlpha = g;
    if (vida >= 0) for (let n = 0; n < w / 60; n++) { const u = resto(t * (.16 + .1 * fixo(n)) + fixo(n * 3), 1), X = x + fixo(n * 7 + 1) * w + 2 * sin(t * 2 + n); c.globalAlpha = g * .5 * (1 - u) * min(1, u * 6); c.strokeStyle = '#eaffff'; c.lineWidth = .6; c.beginPath(); c.arc(X, y + 62 - 58 * u, .8 + 1.3 * fixo(n * 9), 0, TAU); c.stroke(); } c.globalAlpha = g;
    if (vida >= 0) for (const X of [x + 7, x + w - 7]) { c.save(); const H = min(h, 260); c.translate(X, y + 8 + H * .6); c.scale(32, H * .6); const d = c.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, 'rgba(8,38,58,.5)'); d.addColorStop(1, 'rgba(8,38,58,0)'); c.fillStyle = d; c.fillRect(-1, -1, 2, 2); c.restore(); } c.restore();
  },
  /* estrutura de aço: viga treliçada com volume, deitada */
  trelica(c, x0, y, x1, h, passo = 16, A = ['#8f2f1f', '#cf4d33', '#f58a68']) { const n = max(2, round((x1 - x0) / passo)), p = (x1 - x0) / n; for (let i = 0; i < n; i++) cano(c, x0 + i * p, i % 2 ? y - h : y, x0 + (i + 1) * p, i % 2 ? y : y - h, 2, ...A); cano(c, x0 - 2, y, x1 + 2, y, 3.4, ...A); cano(c, x0 - 2, y - h, x1 + 2, y - h, 3.4, ...A); },
  coluna(c, x, y0, y1, A = ['#8f2f1f', '#cf4d33', '#f58a68']) { cano(c, x, y1, x, y0, 8, ...A); ret(c, x - 7, y1 - 3, 14, 3.6, 1, '#5c6870'); },
  cabo(c, x, y0, y1) { cano(c, x, y0, x, y1, 1.7, '#3f4a52', '#8d9aa2', '#d6dee2'); },
};
/* ===== fase 1: canteiro ===== */
Niveis[1] = F => {
  const J = F.J, o = obra(F, 'canteiro'); F.fundo = Fundo.canteiro; F.musica = 'canteiro'; J.peso = 3; F.mae = 0; F.vest = 'ed0'; F.x0 = -250; J.x = -70; F.total = 9;
  o.x = -250; o.chao(710); // até 460
  o.enfeite(-250, -60, -70, 4, c => Piso.container(c, { x: -226, w: 150, yl: -58, b: 0, cor: 1, jan: [16, 50], porta: 108 })); o.enfeite(-20, 40, -30, 2, c => { Enf.cone(c, 24, 0); });
  o.por(V.npc(44, 0, MAE, 'capacete', -1, ['Cadê o capacete, filho?', 'Agora sim. Vai com Deus.'], { nome: 'Mãe', disse(i, F, d) { const s = Som.dura('Agora sim. Vai com Deus.'); if (i === 1 && s) F.ouve = d + s + .35; if (i === 2) F.depois(d - (s ? .2 : 0), () => Aviso('Amém, mãe.', 'fala', 1.7, 'Edson')); if (i === 1) F.depois(s ? d - .3 : .9, () => { F.vest = 'ed1'; F.mae = 1; F.en.find(e => e.nome === 'Mãe').pose = 'acena'; J.prot = 1; Som.toca('capacete'); F.faisca(J.x, J.y - 54, '#ffffff', 10, 70); }); } }));
  o.por(V.placa(170, 0, 'verde', 'pula', () => E.toque ? 'Toca em Pular. Segura para ir mais alto.' : 'Espaço pula. Segura para ir mais alto.'));
  o.linha(208, -16, 4); F.bl.push({ x: 318, w: 72, yl: -24, yr: -24, b: 0, tipo: 'bloco' }); o.linha(336, -44, 3, 18);
  o.arco(448, -30, 5, 72, 34); o.vao(48); o.chao(236); // 508..744
  o.por(V.gatilho(300, () => Aviso('Isso preso no seu pé é a dívida. Pesa, né? Dá pra quitar.', 'amarela', 5))); o.por(V.gatilho(1100, F => F.aviso('Tijolo é trabalho feito. Cada um vai virar parede lá na frente.')));
  o.por(V.cofre(664, 0, 'Cofre. O que entra aqui não sai mais, nem num dia ruim.')); o.enfeite(560, 640, -50, 2, c => Enf.sacos(c, 566, 0, 5));
  o.chao(440, { le: 1 }); // 744..1184
  o.por(V.placa(772, 0, 'amarela', 'pisca', 'Vergalhão no chão. Vai por cima, pelo andaime.')); o.tabua(806, -44, 108, { pe: 0 }); o.tabua(932, -88, 112, { pe: 0, guarda: 0 }); o.tabua(1062, -44, 100, { pe: 0 }); o.por(V.ferros(930, 0, 112)); o.linha(832, -62, 3); o.linha(960, -106, 4, 18); o.linha(1086, -62, 3); o.tabua(950, -138, 62, { guarda: 1, pe: -88 }); o.por(V.folha(981, -160, 0));
  o.vao(196); o.por(V.movel(1200, 0, 74, t => [1198 + 46 * (1 + sin(t * 1.15)), 2])); o.linha(1240, -58, 3, 24); // 1184..1380
  o.chao(470); // 1380..1850
  o.por(V.boleto(1486, 0, 1, 12)); o.por(V.extra(1546, 0, 1)); o.por(V.cancela(1600, 0, 1)); o.por(V.cofre(1682, 0)); o.enfeite(1740, 1800, -80, 2, c => Enf.quadro(c, 1766, 0, 'SEGURANÇA', 'dias sem acidente', '128'));
  o.chao(410, { le: 1 }); o.por(V.placa(1846, 0, 'amarela', 'rolo', 'Rolo na pista. Pula por cima, ou sobe nele.')); o.por(V.rolo(1890, 2190, 0)); o.linha(1960, -66, 6, 26); // 1850..2260
  o.sobe(42).chao(170); o.sobe(42).chao(170); o.linha(2300, -58, 3); o.linha(2470, -104, 4); // 2260..2600, y=-84
  o.enfeite(2470, 2600, -150, -80, c => { Enf.manilha(c, 2536, -84, 24); Enf.manilha(c, 2584, -84, 24); Enf.manilha(c, 2560, -126, 24); }, -4);
  o.y = -42; o.chao(920); // 2600..3520
  o.por(V.placa(2626, -42, 'verde', 'papel', 'Por cima tem mais tijolo e uma página do RDO.')); o.tabua(2656, -86, 92, { pe: -42 }); o.tabua(2766, -130, 92, { pe: -42 }); o.tabua(2656, -174, 92, { pe: -86 }); o.tabua(2766, -218, 104, { pe: -130, guarda: 1 }); o.tabua(2640, -262, 66, { pe: -174, guarda: 1 }); o.por(V.folha(2672, -284, 1)); o.linha(2680, -104, 3); o.linha(2790, -148, 3); o.linha(2680, -192, 3);
  o.tabua(2884, -232, 226, { pe: null }); o.enfeite(2884, 3110, -232, -40, c => { for (const X of [2898, 3096]) Enf.coluna(c, X, -210, -42); Enf.trelica(c, 2886, -211, 3108, 14); }, -2); o.linha(2912, -250, 9, 22); o.por(V.viga(3000, -396, 146, .72, 1.75));
  o.por(V.ferros(2900, -42, 56)); o.por(V.ferros(3110, -42, 56)); o.linha(2990, -60, 4); o.tabua(3134, -186, 78, { pe: -42 }); o.tabua(3236, -140, 78, { pe: -42 }); o.tabua(3338, -94, 78, { pe: -42 }); o.por(V.saco(3275, -300, -140, 3.4)); o.por(V.saco(3377, -300, -94, 3.4, 1.6)); o.linha(3150, -204, 3); o.linha(3354, -112, 3); o.enfeite(3180, 3460, -330, -290, c => { for (const X of [3196, 3444]) Enf.cabo(c, X, -900, -320); Enf.trelica(c, 3190, -308, 3450, 12, 18); }, -2); o.enfeite(3440, 3516, -80, -40, c => Enf.carrinho(c, 3466, -42));
  o.vao(136); o.por(V.movel(3544, -42, 86, t => [3544, -107 + 65 * cos(t * .9)])); // 3520..3656
  o.y = -172; o.chao(430); // 3656..4086
  o.por(V.boleto(3776, -172, 2, 15)); o.por(V.extra(3836, -172, 2)); o.por(V.cancela(3890, -172, 2)); o.por(V.cofre(3966, -172)); o.enfeite(3676, 3720, -230, -170, c => Enf.banheiro(c, 3698, -172)); o.enfeite(4000, 4070, -200, -170, c => { Enf.tambor(c, 4014, -172); Enf.tambor(c, 4034, -172, 'verm'); Enf.tambor(c, 4024, -195, 'verde'); });
  o.arco(4090, -206, 5, 74, 30); o.vao(80).chao(130); o.linha(4200, -190, 3); o.arco(4300, -206, 5, 78, 30); o.vao(86).chao(118); // 4166..4296, 4382..4500
  o.por(V.movel(4524, -172, 66, t => [4524, -190 + 44 * sin(t * 1.3)])); o.por(V.movel(4626, -200, 66, t => [4626, -206 + 50 * sin(t * 1.3 + 2)])); o.tabua(4560, -318, 78, { pe: null, guarda: 1 }); o.enfeite(4560, 4640, -900, -318, c => { Enf.cabo(c, 4570, -900, -344); Enf.cabo(c, 4628, -900, -344); }, -2); o.por(V.folha(4599, -340, 2)); o.linha(4536, -250, 2, 24); o.linha(4640, -268, 2, 24);
  o.vao(218); o.y = -152; o.chao(620); // 4718..5338
  o.por(V.rolo(4790, 5010, -152, 58)); o.linha(4830, -222, 5, 30); o.enfeite(5020, 5140, -240, -150, c => Enf.escav(c, 5060, -152)); o.enfeite(5150, 5200, -170, -150, c => { Enf.cone(c, 5160, -152); Enf.cone(c, 5182, -152); });
  o.por(V.cenario(5230, -152, 60, (c, F) => { fig(c, 'relogio', 0, 5229, -152); escreve(c, '16h30', 5229, -207.4, 8, '#16361f'); }, -1)); o.por(V.placa(5188, -152, 'verde', 'casa', null)); o.por(V.saida(5222, -152));
  for (const [x, y] of [[300, 0], [716, 0], [1800, 0], [3500, -42], [4060, -172]]) o.enfeite(x - 8, x + 8, y - 16, y + 2, c => Enf.cone(c, x, y)); o.enfeite(1400, 1450, -60, 2, c => Enf.tambor(c, 1420, 0)); F.x1 = 5338; F.abX = x => x > 3520 ? -110 : x > 2260 ? -30 : 0; F.abismo = 230; o.fecha(); o.mato('canteiro', .8);
};

/* ===== fase 2: a noite ===== */
Niveis[2] = F => {
  F.noite = 1; F.corPo = '#7fb6b0'; const J = F.J, o = obra(F, 'laje'); F.musica = 'noite'; J.peso = 1; F.vest = 'ed2'; F.x0 = -270; J.x = -128; F.ondas = 0;
  F.fundo = (c, cam, y0, t) => { const k = F.amanhece; if (k < .98) Fundo.noite(c, cam, y0, t, { bicho: (g, q) => { const m = F.mare; if (m && m.niv > .1) { const u = resto(m.t / 9, 1), f = floor(m.t / 9) % 2 ? -1 : 1; g.save(); g.globalAlpha = m.niv * .85; g.translate(VW * (f > 0 ? mix(-.4, 1.4, u) : mix(1.4, -.4, u)), y0 - 120 + 40 * sin(q * .6)); g.scale(f, 1); bicho(g, 0, 0, 1.05 + m.n * .25, q, { boca: .6 + .4 * sin(q * 2), sombra: .5, cor: '#0a3a4c' }); g.restore(); } else if (!F.murou) { const u = resto(q / 46, 1); g.save(); g.globalAlpha = .6; bicho(g, mix(-160, VW + 260, u), y0 - 118 + sin(q * .5) * 16, .5, q, { boca: .4, sombra: .62, cor: '#0d3d55', luz: .55 }); g.restore(); } } }); if (k > .02) { c.globalAlpha = k; Fundo.canteiro(c, cam, y0, t); c.globalAlpha = 1; } };
  const dr = o.por(V.drone()); dr.x = -150; dr.y = -8; dr.vx = 0;
  o.x = -270; o.chao(640); // até 370
  o.enfeite(-250, -60, -110, 4, c => { Piso.container(c, { x: -236, w: 150, yl: -56, b: 0, cor: 1, jan: [18], porta: 88, noite: 1 }); Piso.container(c, { x: -236, w: 150, yl: -106, b: -56, cor: 3, jan: [22, 86], noite: 1, luz: 0 }); }); o.por(V.cenario(-200, 0, 50, (c, F) => { F.luzes.push({ x: -206, y: -30, r: 84, cor: '#ffd58a', f: .26 }); }));
  o.por(V.gatilho(-140, () => { const s = '22h. Só você, o celular e o silêncio.', q = Som.dura(s); if (q) F.ouve = q + .1; Aviso(s, 'azul', 3.4); F.depois(max(2.6, q + .3), () => { dr.on = 1; Som.toca('drone'); Aviso('Seu drone vai na frente, iluminando.', 'verde', 3.4); }); })); o.enfeite(60, 100, -120, 2, c => Enf.poste(c, 70, 0, 104, 1)); o.por(V.cenario(84, 0, 20, (c, F) => { clarao(c, 95, -108, 0); F.luzes.push({ x: 95, y: -60, r: 104, cor: '#ffd58a', f: .2 }, { x: 95, y: -106, r: 30, cor: '#ffe9b0', f: .6 }); }));
  o.por(V.placa(140, 0, 'mentira', 'pisca', 'Brilha bonito, né? Repara na linha.')); o.por(V.isca(236, -66, ISCAS[0], { dy: 4 })); o.linha(190, -14, 5, 22);
  o.caixa(370, 0, 126, 46, { cor: 0, jan: [20, 76], ch: 0 }); o.linha(396, -64, 4); o.por(V.isca(524, -84, ISCAS[1], { dy: 26, w: 1.5 })); o.caixa(562, 0, 126, 46, { cor: 2, jan: [16], porta: 90, luz: 0 }); o.caixa(614, -46, 120, 46, { cor: 3, jan: [18, 72] }); o.arco(496, -72, 3, 62, 14); o.linha(640, -110, 3);
  F.bl.push({ x: 370, w: 420, yl: 0, yr: 0, b: 420, tipo: 'laje', ch: 1 }); o.tabua(764, -92, 84, { pe: 0 }); o.linha(784, -110, 2, 22);
  o.x = 790; o.chao(476, { le: 1 }); // 790..1266
  o.por(V.placa(876, 0, 'azul', 'fone', 'Quando apertar, liga pra alguém. Serve qualquer assunto.')); o.por(V.isca(960, -58, ISCAS[2], { dx: 30, dy: 8, w: 1.1 })); o.por(V.telefone(936, 0, 'Mãe', 'Oi, meu filho! Já jantou?', 'Dez minutos de conversa boba, e o escuro recuou.')); o.por(V.mare(1062, 1, 2)); o.por(V.cofre(1196, 0));
  // subida de containers
  o.vao(52); o.y = 0; o.caixa(1318, 0, 120, 46, { cor: 0, jan: [48] }); o.caixa(1486, -40, 120, 52, { cor: 1, jan: [16, 74], luz: 0 }); o.caixa(1654, -84, 124, 54, { cor: 2, jan: [20], porta: 84 }); for (const [x, y] of [[1318, 0], [1486, -40], [1654, -84]]) F.bl.push({ x: x + 6, w: 108, yl: y, yr: y, b: 420, tipo: 'laje' }); o.linha(1340, -64, 4); o.linha(1508, -110, 4); o.linha(1676, -156, 4);
  o.por(V.isca(1462, -104, ISCAS[3], { gira: 1.3, r: 30 })); o.por(V.isca(1630, -158, ISCAS[4], { gira: -1.5, r: 32 })); o.tabua(1566, -190, 62, { pe: -92, guarda: 1 }); o.por(V.folha(1597, -212, 3));
  o.ir(1830, -56); o.chao(590); // 1830..2420
  o.enfeite(2006, 2094, -232, -52, c => Enf.igreja(c, 2010, -56)); o.por(V.cenario(2046, -56, 40, (c, F) => { F.luzes.push({ x: 2047, y: -92, r: 128, cor: '#ffd58a', f: .28 }, { x: 2047, y: -214, r: 40, cor: '#ffe9b0', f: .3 }); })); o.por(V.folha(1930, -84, 4)); o.linha(1860, -74, 3); o.por(V.telefone(2152, -56, 'Irmão da igreja', 'Tô aqui. Pode falar.')); o.por(V.isca(2196, -128, ISCAS[5], { dx: 40, dy: 10, w: 1 })); o.por(V.mare(2252, 2, 3)); o.por(V.cofre(2370, -56));
  // perseguição
  o.por(V.gatilho(2452, F => { F.fera = V.fera(F, F.cam.x - 130); F.en.push(F.fera); Som.toca('rugido'); treme([40, 30, 40]); Aviso('Essa é a Só Mais Uma. Corre: ela não alcança quem segue em frente.', 'mentira', 3.6); })); o.chao(200, { le: 1 }); // 2420..2620
  o.linha(2500, -74, 4); o.vao(66); o.caixa(2686, -56, 124, 44, { cor: 3, jan: [20, 78], luz: 0 }); F.bl.push({ x: 2692, w: 112, yl: -56, yr: -56, b: 420, tipo: 'laje' }); o.linha(2710, -118, 4); o.tabua(2868, -112, 96, { pe: 300 }); o.linha(2886, -130, 3, 22); o.ir(3018, -56); o.chao(250); o.por(V.ferros(3130, -56, 38)); o.arco(3108, -88, 5, 80, 30); o.vao(76); // 3018..3268, até 3344
  o.caixa(3344, -56, 122, 44, { cor: 0, jan: [20] }); o.caixa(3466, -56, 122, 90, { cor: 1, jan: [18, 70] }); F.bl.push({ x: 3350, w: 232, yl: -56, yr: -56, b: 420, tipo: 'laje' }); o.linha(3370, -118, 3); o.linha(3490, -164, 4); o.por(V.isca(3406, -160, ISCAS[6], { dy: 10 })); o.tabua(3652, -122, 96, { pe: 300 }); o.linha(3672, -140, 3, 22);
  o.ir(3796, -56); o.chao(900); // 3796..4696
  o.por(V.gatilho(3830, F => { if (F.fera) F.fera.sai = 1; })); o.por(V.telefone(3890, -56, 'Alicia', 'Oi, amor! Ainda acordado?', 'Ela riu de alguma coisa, e o escuro foi embora junto.')); o.por(V.folha(4349, -108, 5)); o.por(V.mare(4120, 3, 4, () => { F.podeMuro = 1; })); o.por(V.dique(4250, -56));
  o.por(V.extra(4392, -56, 3)); o.linha(4330, -74, 3); o.por(V.boleto(4462, -56, 3, 18, F => {
    const f = F.ferro; F.lento = 1.5; F.trava = 1.6; f.dano = 1; Som.toca('quebra'); treme([80, 40, 120]); F.murou = 1; F.depois(.3, () => { F.J.peso = 0; f.solto = .01; f.vx = -150; f.vy = -240; F.pisca = .8; F.corPisca = '#fff4d6'; F.treme = 1; for (let i = 0; i < 16; i++) F.pt.push({ x: mix(F.J.x, f.x, i / 16), y: F.J.y - 5, vx: (fixo(i) - .5) * 300, vy: -120 - 200 * fixo(i + 7), g: 800, v: 1, t: 0, r: 2.2, cor: '#8d9ba2' }); Som.toca('livre'); Som.musica(null); F.depois(1.9, () => Som.musica('voo')); Aviso('Dívida quitada.', 'verde', 2.4); F.depois(2.4, () => Aviso(E.toque ? 'Sem peso, você pula duas vezes. Toca de novo no ar.' : 'Sem peso, você pula duas vezes. Aperta de novo no ar.', 'verde', 4.4)); });
  }));
  o.por({ x: 0, y: 0, sempre: 1, p(h, F) { if (F.J.peso === 0) F.amanhece = chega(F.amanhece, faixa(4500, 5250, F.J.x), 1.4, h); } });
  o.por(V.cancela(4524, -56, 3)); o.por(V.cofre(4600, -56)); o.por(V.placa(4660, -56, 'verde', 'dupla', null)); o.vao(70); o.caixa(4766, -56, 124, 104, { cor: 2, jan: [18, 76] }); F.bl.push({ x: 4772, w: 112, yl: -56, yr: -56, b: 420, tipo: 'laje' }); o.linha(4790, -180, 4); o.tabua(4960, -262, 92, { pe: 300 }); o.linha(4978, -282, 3, 24); o.arco(4896, -236, 3, 56, 30); o.arco(5062, -290, 6, 130, 34); o.ir(5180, -150); o.chao(640); // 5180..5820
  o.linha(5240, -168, 5, 24); o.enfeite(5330, 5400, -290, -146, c => Enf.poste(c, 5350, -150, 104, 1)); o.por(V.placa(5440, -150, 'verde', 'carro', null, 84, 'Alicia 1.600 km')); o.enfeite(5480, 5620, -210, -146, c => Enf.picape(c, 5556, -150, 1, { carga: 1 })); o.por(V.saida(5516, -150)); F.x1 = 5820; F.abismo = 200; F.abX = x => x > 5120 ? -120 : 0; o.mar('laje'); o.fecha();
};

/* ===== fase 5: a serra ===== */
Niveis[5] = F => {
  const J = F.J, o = obra(F, 'pedra', 700); F.fundo = Fundo.serra; F.musica = 'serra'; F.corPo = '#cfe3c0'; J.peso = 0; F.vest = 'ed3'; F.x0 = -230; J.x = -30; F.totalFlores = 7; F.metros = 900;
  const arv = (x, y, h, k = 0) => o.enfeite(x - h * .55, x + h * .55, y - h * 1.12, y + 5, c => Enf.arvore(c, x, y, h, 'abcd'[k], x % 3 ? 1 : -1), -5), flor = (x, y, k, e = 1) => o.enfeite(x - 26, x + 26, y - 30, y + 4, c => Enf.hortensia(c, x, y + 1, k, e), 1), sam = (x, y, e = 1) => o.enfeite(x - 26, x + 26, y - 28, y + 4, c => Enf.samambaia(c, x, y + 1, e), 1), agua = (x, w, y, h, vida = 4) => (F.lagos = F.lagos || []).push({ x: x + 6, w: w - 12, y, h }) && o.enfeite(x - 40, x + w + 40, y - 60, y + h, c => { for (const [q, e, f] of [[24, .95, 1], [w - 26, 1.05, -1], [w - 44, .8, 1]]) fig(c, 'taboa', 0, x + q, y + 3, e, f, sin(F.t * 1.1 + q) * .02); Enf.lago(c, x, y, w, h, F.t, vida); for (const [q, e, f] of [[34, .92, 1], [w - 40, 1, -1]]) fig(c, 'ninfeia', 0, x + q + sin(F.t * .5 + q) * 1.6, y + .5 + sin(F.t * 1.5 + q) * .7, e, f, sin(F.t * 1.2 + q) * .02); }, -2);
  o.x = -230; o.chao(500); o.enfeite(-200, -60, -60, 4, c => Enf.picape(c, -130, 0, 1)); o.por(V.placa(60, 0, 'marrom', LUGAR.ic, LUGAR.fala, 74, LUGAR.nome)); arv(-190, 0, 120); arv(20, 0, 92, 1); arv(180, 0, 130, 3); flor(110, 0, 'azul'); sam(230, 0); // até 270
  o.rampa(250, 74); o.linha(300, -34, 1); for (let i = 0; i < 7; i++) o.por(V.tijolo(300 + i * 32, -26 - i * 9.4)); o.chao(170); arv(560, -74, 118); arv(640, -74, 84, 2); flor(600, -74, 'azul', .9); // 520..690
  o.por(V.gatilho(560, F => F.aviso(E.toque ? 'Pulo duplo: toca de novo no ar.' : 'Pulo duplo: aperta de novo no ar.')));
  agua(684, 282, -36, 900); o.por(V.pedraSolta(726, -82)); o.por(V.pedraSolta(806, -96)); o.por(V.pedraSolta(886, -86)); o.por(V.girassol(828, -166)); o.arco(730, -120, 4, 190, 6); o.vao(270); // 690..960
  o.sobe(12).chao(210); sam(990, -86, 1.1); arv(1010, -86, 104, 3); o.por(V.taioba(1124, -86)); // 960..1170, y=-86
  o.arco(1118, -150, 3, 10, 10); o.sobe(158).chao(230); arv(1240, -244, 126); flor(1300, -244, 'rosa'); o.linha(1210, -262, 4); o.tabua(1290, -346, 70, { pe: null, tipo: 'toco' }); o.por(V.folha(1326, -372, 6)); // 1170..1400, y=-244
  o.rampa(240, 56); o.chao(560); // 1400..1640, 1640..2200, y=-300
  o.enfeite(1720, 1920, -480, -296, c => Enf.casa(c, 1742, -300)); o.enfeite(1900, 2030, -350, -296, c => Enf.mesa(c, 1908, -300)); o.por(V.cenario(1850, -440, 20, (c, F) => fumaca(c, 1851, -445, 4.4, '#fffaf0', F.t * .7, .7), -2));
  FAMILIA.forEach((q, i) => o.por(V.npc([1712, 1736, 1906, 2020, 2046, 1892][i], -300, q, ['acena', 'parado', 'acena', 'parado', 'acena', 'acena'][i], i > 2 && i < 5 ? -1 : 1, i === 1 ? ['Vai lá, filho. O almoço espera.'] : i === 2 ? ['Ela subiu faz meia hora. Corre!'] : null, { nome: i === 1 ? 'Pai' : 'Sogra', voz: ['@mae4', 0, 0, '@sogro1', '@mano1', '@cacula1'][i], longe: i ? 210 : 270 }))); o.por(V.folha(1600, -319, 7)); o.por(V.cofre(2110, -300)); arv(1670, -300, 132, 1); arv(2170, -300, 110, 3); o.enfeite(1655, 1720, -322, -296, c => Enf.cerca(c, 1660, -300)); flor(2066, -300, 'azul'); flor(2146, -300, 'rosa', .9);
  // vale com vento
  o.por(V.placa(2184, -300, 'amarela', 'vento', 'Vento subindo no vale. Pula dentro dele e plana.')); o.por(V.vento(2250, 92, -640, -200)); o.por(V.vento(2468, 92, -680, -200)); o.por(V.girassol(2296, -560)); for (let i = 0; i < 5; i++) o.por(V.tijolo(2296 + (i % 2 ? 14 : -14), -340 - i * 34)); o.tabua(2366, -400, 78, { pe: null, tipo: 'toco' }); for (let i = 0; i < 5; i++) o.por(V.tijolo(2514 + (i % 2 ? 14 : -14), -400 - i * 34)); o.vao(410); // 2200..2610
  o.y = -372; o.chao(250); arv(2660, -372, 112); sam(2700, -372); o.por(V.bichinho(2752, -372)); // 2610..2860
  agua(2854, 382, -346, 900); o.por(V.movel(2890, -372, 78, t => [2888 + 44 * (1 + sin(t * .9)), -370], 'tora')); o.por(V.movel(3060, -372, 78, t => [3060 + 40 * (1 + sin(t * .9 + 2.2)), -378], 'tora')); o.linha(2930, -400, 3, 22); o.linha(3100, -408, 3, 22); o.por(V.girassol(3040, -478)); o.vao(370); // 2860..3230
  o.chao(170); o.por(V.taioba(3262, -372, 690)); arv(3370, -372, 100, 2); // 3230..3400
  o.sobe(40); F.bl.push({ x: 3400, w: 900, yl: -372, yr: -372, b: 400, tipo: 'pedra', ch: 1, le: 1, z: -1 }); const L = (x, y, w, h = 40, op) => F.bl.push({ x, w, yl: y, yr: y, b: y + h, tipo: 'pedra', ...op });
  L(3312, -494, 88, 30); L(3190, -574, 86, 34); o.por(V.pedraSolta(3318, -646, 46)); L(3176, -716, 84, 34); o.por(V.girassol(3216, -744)); L(3400, -742, 120, 372, { ld: 1, claro: 1 }); const paredao = F.bl[F.bl.length - 1]; o.linha(3330, -512, 3); o.linha(3208, -592, 3); o.linha(3424, -760, 4); arv(3480, -742, 88, 1);
  o.ir(3520, -742); o.chao(330, { le: 1, claro: 1, viz: paredao }); o.por(V.cofre(3620, -742)); o.por(V.folha(3720, -772, 8)); flor(3560, -742, 'azul'); arv(3790, -742, 124); sam(3680, -742); // 3520..3850
  o.por(V.pedraSolta(3890, -752)); o.por(V.vento(3946, 80, -1010, -660)); o.por(V.girassol(3986, -960)); o.por(V.pedraSolta(4048, -780)); o.arco(3900, -790, 4, 170, 26); o.vao(250); // 3850..4100
  o.sobe(38); o.chao(340); arv(4140, -780, 96, 3); sam(4200, -780, 1.2); o.por(V.girassol(4180, -806)); // 4100..4440, y=-780
  // passagem por dentro da pedra
  F.bl.push({ x: 4236, w: 330, yl: -1300, yr: -1300, b: -905, tipo: 'pedra', corta: 1 }); o.enfeite(4216, 4586, -960, -776, c => fig(c, 'final_gruta', 0, 4233, -778), .5); o.por(V.girassol(4400, -806)); o.linha(4300, -798, 3); o.chao(880); // 4440..5320
  LUGAR.cena(o, F);
  F.x1 = 5320; F.abismo = 150; F.abX = x => x < 1170 ? 0 : x < 2200 ? -160 : x < 3400 ? -260 : -620;
  for (const [x, y, e] of FLORES) o.por(V.cenario(x, y, 10, (c, F) => Enf.girassol(c, x, y + 1, F.t, e), x === 4760 ? 1 : -1));
  F.moca = { x: 4832, y: -780, f: -1, pose: 'parado' }; o.por({ x: 4832, y: -780, z: -1, d(c, F) { const m = F.moca, a = m.pose; if (m.some) return; if (m.antes) m.antes(c); sombra(c, m.x + 3, m.y + .6, 36, .42); pessoa(c, ALICIA, a, m.u ?? F.t / (a === 'acena' ? .95 : 3.3), { x: m.x, y: m.y, f: m.f, pisca: resto(F.t, 3.3) < .13 }); } });
  o.por(V.gatilho(4610, F => Final.comeca(F))); o.fecha(); o.mato('pedra', 1.2);
};
