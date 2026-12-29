'use strict';
/* Fase 3: o levantamento aéreo. Sozinho o drone segue em frente; segura sobe, solta desce; o controle da esquerda acelera e dá ré. */
const VOO = { fim: 10560, teto: -296, alvo: 8, hw: 18 };
const FOTOS = ['Tanque', 'Chaminé', 'Silos', 'Prédio 1', 'Antena', 'Prédio 2', 'Pátio', 'Estrada'];
FOLHAS.push('RDO 10. Visto de cima, o que parecia enorme cabe na palma da mão.', 'RDO 11. Vento de través. Corrigiu a rota e seguiu.', 'RDO 12. Daqui de cima já dá pra ver a estrada.');
Fundo.voo = (c, cam, y0, t) => { // fazenda, rio e fábrica vistos do alto
  c.fillStyle = cai(c, 0, 0, 0, y0, '#3f9fd8', [.35, '#8fd0ea'], [.6, '#fdeecb'], '#fbe0b0'); c.fillRect(0, 0, VW, VH); const h = y0 - (EMPE ? 176 : 166), sx = VW * .8 - cam.x * .004, sy = h - 74; Fundo.sol(c, sx, sy, 15, '#ffe0a0', '#fff6d6'); Fundo.nuvens(c, { x: cam.x * .6 }, h - 58, t, .95, .8); if (EMPE) Fundo.nuvens(c, { x: cam.x * .9 + 900 }, h - 250, t, .9, 1.1);
  Fundo.faixa(c, 'bg_colinas', cam.x * .02 + 200, h + 10, .5, 0); Fundo.faixa(c, 'bg_voo', cam.x * .055, y0 + 20, .8); Fundo.nevoa(c, cam, h + 34, t, .06, .55); Fundo.raios(c, sx, sy, t, .7);
};
/* peças do canteiro alto: cada uma desenha e já marca onde bate */
const Alto = {
  bate(F, x, y0, w, y1) { F.bl.push({ x, w, yl: y0, yr: y0, b: y1, tipo: 'nada', dur: 1 }); }, // de y0 (em cima) até y1
  tanque(o, F, x) { o.enfeite(x - 72, x + 84, -106, 6, c => fig(c, 'voo_tanque', 0, x, 0), -1); Alto.bate(F, x - 60, -72, 120, 0); Alto.bate(F, x - 44, -84, 88, -70); },
  silos(o, F, x) { o.enfeite(x - 28, x + 96, -178, 6, c => fig(c, 'voo_silos', 0, x, 0), -1); Alto.bate(F, x - 19, -124, 38, 0); Alto.bate(F, x + 33, -138, 38, 0); Alto.bate(F, x - 14, -162, 82, -148); },
  tubos(o, F, x) { o.enfeite(x - 16, x + 196, -54, 6, c => fig(c, 'voo_tubos', 0, x, 0), -1); Alto.bate(F, x - 6, -40, 182, 0); },
  chamine(o, F, x, h) { o.enfeite(x - 28, x + 32, -h - 12, 4, c => trecho(c, 'voo_chamine', -26, 30, x - 26, -h, -10, h), -1); Alto.bate(F, x - 17, -h - 2, 34, 0); o.por({ x: x - 40, w: 80, y: -h, z: -1, p(q, F) { const J = F.J, cy = J.y - 24; if (abs(J.x - x) < 34 && cy < -h && cy > -h - 130) { J.sopra = .12; if (!this.s) { this.s = 1; Som.toca('vento'); } } else if (abs(J.x - x) > 120) this.s = 0; }, d(c, F) { for (let i = 0; i < 9; i++) { const u = resto(F.t * .34 + i / 9, 1); sopro(c, x + sin(F.t * 1.1 + i * 2) * 7 * u + 22 * u * u, -h - 6 - u * 118, 11 + 25 * u, '#ffffff', .62 * (1 - u) * min(1, u * 6)); } } }); },
  mastro(c, n, x, y0, y1) { for (let y = y1; y > y0; y -= 60) { const h = min(60, y - y0); trecho(c, n, -14, 18, x - 14, y, -h, 0); } },
  /* as torres ficam atrás, como as dos guindastes: dá para passar na frente. só o cabo atrapalha */
  antena(o, F, x, h) { o.enfeite(x - 26, x + 30, -h - 16, 12, c => { Alto.mastro(c, 'voo_antena', x, -h, -8); fig(c, 'voo_pe', 0, x, 0, .8); cano(c, x, -h, x, -h - 14, 1.8, '#5d6b74', '#a9b7be', '#eef4f5'); }, -1); o.por(V.cenario(x, -h - 15, 6, (c, F) => { const k = resto(F.t, 1.1) < .55 ? 1 : .25; bola(c, x, -h - 15, 2.6, 2.6, '#ff5a43'); c.globalCompositeOperation = 'lighter'; brilho(c, x, -h - 15, 17, '#ff5a43', k); c.globalCompositeOperation = 'source-over'; }, -.5)); },
  cabo(o, F, x0, y0, x1, y1, folga) { const n = max(3, round((x1 - x0) / 46)), P = u => [mix(x0, x1, u), mix(y0, y1, u) + 4 * folga * u * (1 - u)]; for (let i = 0; i < n * 2; i++) { const a = P(i / n / 2), b = P((i + 1) / n / 2); Alto.bate(F, a[0], min(a[1], b[1]) - 3, b[0] - a[0], max(a[1], b[1]) + 3); } o.enfeite(x0, x1, min(y0, y1) - 8, max(y0, y1) + folga + 8, c => { c.lineCap = 'round'; for (const [l, k] of [[2.6, '#2f3a42'], [1, '#9fb0b8']]) { c.strokeStyle = k; c.lineWidth = l; c.beginPath(); for (let i = 0; i <= 30; i++) { const p = P(i / 30); c.lineTo(p[0], p[1]); } c.stroke(); } for (let i = 1; i < n; i++) { const p = P(i / n), q = P(i / n + .01); fig(c, 'voo_bola', 0, p[0], p[1], .82, 1, atan2(q[1] - p[1], q[0] - p[0])); } }, -.6); },
  predio(o, F, x, cols, andares, vao) { // vao: andar aberto (0 é o térreo)
    const w = cols * 96; o.enfeite(x - 8, x + w + 24, -andares * 72 - 20, 6, c => { for (let a = 0; a < andares; a++) for (let i = 0; i < cols; i++) fig(c, a === vao ? 'voo_vao' : (i + a) % 2 ? 'voo_parede_b' : 'voo_parede_a', 0, x + i * 96, -a * 72); trecho(c, 'voo_laje', -6, w / 2, x - 6, -andares * 72); trecho(c, 'voo_laje', 206 - w / 2 - 14, 206, x + w / 2, -andares * 72); }, -1);
    if (vao > 0) Alto.bate(F, x, -vao * 72 + 5, w, 0); if (vao < andares - 1) Alto.bate(F, x, -andares * 72 - 4, w, -(vao + 1) * 72 - 4); else Alto.bate(F, x, -andares * 72 - 6, w, -andares * 72 + 3);
  },
  /* guindaste: a torre fica atrás, só a carga atrapalha */
  grua(o, F, x, topo, dir, braco, tipo, mv) {
    const X = x + dir * braco; o.enfeite(x - 210, x + 210, topo - 50, 12, c => { Alto.mastro(c, 'voo_mastro', x, topo + 8, -8); fig(c, 'voo_pe', 0, x, 0); fig(c, 'voo_lanca', 0, x, topo, 1, dir); }, -4);
    const w = tipo === 'viga' ? 60 : 36, h = tipo === 'viga' ? 14 : 38, b = { x: X - w / 2, w, yl: -150, yr: -150, b: -110, esp: h, tipo: 'nada', dur: 1, mv: t => [X - w / 2, mv(t)] }; F.bl.push(b);
    o.por({ x: X - 40, w: 80, y: 0, z: -.5, d(c) { const y = b.yl, A = ['#3f4a52', '#8d9aa2', '#d6dee2'], g = tipo === 'viga' ? y - 34 : y - 24; cano(c, X, topo + 6, X, g - 8, 1.7, ...A); fig(c, 'gancho', 0, X, g, .9); if (tipo === 'viga') { for (const q of [-22, 22]) cano(c, X, g + 10, X + q, y + 1, 1.3, ...A); fig(c, 'viga', 0, X, y + 7); } else fig(c, 'voo_carga', 0, X, y + 33); } });
  },
};
Object.assign(V, {
  /* foto do levantamento: o drone passa pelo meio do quadro */
  foto(x, y, n, pe) {
    return { x: x - 40, w: 80, y, n, z: -.4, k: 0, p(h, F) { const J = F.J; if (!this.ok && abs(J.x - x) < 30 && abs(J.y - 24 - y) < 31) { this.ok = 1; F.fotografa(this, x, y); } if (this.ok) this.k = min(1, this.k + h * 2.2); if (!this.ok) this.perdeu = J.x > x + 60; },
      d(c, F) { if (pe !== undefined) fig(c, 'voo_alvo', 0, x, pe); const t = F.t, e = 1 + .05 * sin(t * 4) + this.k * .35, a = this.ok ? 1 - this.k : this.perdeu ? .3 : 1; if (a < .02 || F.clica) return; c.save(); c.translate(x, y); c.scale(e, e); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; brilho(c, 0, 0, 46, '#8fe0ff', .34); c.globalCompositeOperation = 'source-over'; c.lineCap = 'round'; c.lineJoin = 'round'; for (const [l, k] of [[4.4, 'rgba(16,50,72,.55)'], [2.2, '#ffffff']]) { c.strokeStyle = k; c.lineWidth = l; c.beginPath(); for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(p * 30, q * 13); c.lineTo(p * 30, q * 24); c.lineTo(p * 18, q * 24); } c.moveTo(-5, 0); c.lineTo(5, 0); c.moveTo(0, -5); c.lineTo(0, 5); c.stroke(); } c.globalAlpha = 1; c.restore(); } };
  },
  bateria(x, y) { return { x, y, p(h, F) { const J = F.J; if (abs(J.x - x) < 26 && abs(J.y - 24 - y) < 30) { this.fora = 1; F.bat = 1; F.avB = 0; Som.toca('bateria'); treme(14); F.faisca(x, y, '#8ff0a8', 12, 90); } }, d(c, F) { c.globalCompositeOperation = 'lighter'; brilho(c, x, y, 32, '#6fe08f', .45 + .12 * sin(F.t * 4)); c.globalCompositeOperation = 'source-over'; fig(c, 'bateria', F.t * 5, x, y + sin(F.t * 2.4 + x) * 2); } }; },
  /* cofre no chão: os tijolos caem dentro dele quando o drone passa por cima */
  base(x) {
    return { x, y: 0, z: -.5, ab: 0, n: 0, espera: 0, p(h, F) { const J = F.J; if (!this.fez && abs(J.x - x) < 46) { this.fez = 1; F.pouso = x; if (F.mao) { const n = F.mao; F.mao = 0; this.espera = 1 + n * .05; Som.toca('abre'); for (let i = 0; i < n; i++) F.voa(J.x + (i % 3 - 1) * 8, J.y - 12, x + (i % 3 - 1) * 7, -22, () => { F.guardou++; this.n++; Som.toca('guarda', i); }, i); F.depois(1 + n * .055, () => Som.toca('fecha')); } } this.espera = max(0, this.espera - h); this.ab = chega(this.ab, this.espera > 0 ? 1 : 0, 9, h); },
      d(c, F) { fig(c, 'voo_pouso', 0, x + 2, 6, .82); cofre(c, x, 0, this.ab, this.n, F.t); placa(c, x - 44, 0, 'azul', 'cofre', 58); fig(c, 'voo_biruta', F.t * 9, x + 52, 0); } };
  },
  urubu(x, y, amp, w, v = 46, fase = 0) {
    return { x, y, z: .6, sempre: 1, p(h, F) { const J = F.J; if (!this.vai) { if (x - J.x > 620) return; this.vai = 1; } if (this.foge) { this.foge += h; this.x += 150 * h; this.yy -= 190 * h; if (this.foge > 2.4) this.fora = 1; return; } this.x -= v * h; this.yy = y + amp * sin(F.t * w + fase); if (abs(this.x - J.x) < 27 && abs(this.yy - J.y + 24) < 19) { F.fere(this.x, 3); this.foge = .01; Som.toca('grasna'); if (!F.avU) { F.avU = 1; Aviso('O urubu está bem. Ficou foi bravo.', 'amarela', 2.6); } } if (this.x < J.x - 700) this.fora = 1; },
      d(c, F) { const u = F.t * (this.foge ? 17 : 9) + fase * 3; fig(c, 'urubu', u, this.x, this.yy ?? y, .62, this.foge ? 1 : -1); } };
  },
});

Niveis[3] = F => {
  const J = F.J, o = obra(F, 'canteiro'); F.fundo = Fundo.voo; F.musica = 'voo'; J.peso = 0; F.vest = 'ed1'; F.x0 = -400; F.x1 = VOO.fim + 900; J.x = 60; J.y = 10; o.x = -420; o.chao(VOO.fim + 1400, { le: 1, ld: 1 });
  // partida
  o.enfeite(-300, -90, -70, 6, c => fig(c, 'picape_carga', 0, -190, 0)); o.enfeite(-90, -40, -40, 6, c => fig(c, 'voo_maleta', 0, -62, 0), -.8); o.por(V.npc(-14, 0, 'ed1', 'controle', 1)); o.enfeite(0, 130, -30, 40, c => fig(c, 'voo_pouso', 0, 62, 6), -.9); o.enfeite(150, 220, -90, 6, c => fig(c, 'capim_seco', 0, 150, 1)); o.por(V.cenario(170, 0, 60, (c, F) => fig(c, 'voo_biruta', F.t * 9, 172, 0), -1));
  const onda = (x, y, n, a, p = 26, f = 0) => { const k = 1.55, m = max(3, round(n / k)); for (let i = 0; i < m; i++) o.por(V.tijolo(x + i * p * k, y + a * sin(i * .62 * k + f))); };
  onda(420, -110, 9, 46); onda(740, -150, 6, -30);
  Alto.tanque(o, F, 1010); o.por(V.foto(1010, -166, 1, -90)); o.arco(1110, -120, 5, 120, 30);
  Alto.tubos(o, F, 1330); Alto.antena(o, F, 1290, 200); Alto.antena(o, F, 1560, 200); Alto.cabo(o, F, 1290, -198, 1560, -198, 26); onda(1340, -92, 7, 10);
  Alto.chamine(o, F, 1800, 150); o.por(V.gatilho(1560, () => Aviso('Vapor quente empurra para cima.', 'amarela', 2.6))); o.por(V.foto(1910, -212, 2)); o.linha(1770, -196, 4, 22);
  Alto.silos(o, F, 2130); o.linha(2056, -190, 3, 20); o.por(V.foto(2166, -212, 3)); o.linha(2216, -190, 3, 20); o.por(V.folha(2260, -60, 9)); o.linha(2290, -66, 4, 22);
  Alto.grua(o, F, 2330, -302, 1, 150, 'carga', t => -150 + 62 * sin(t * .9)); Alto.grua(o, F, 2640, -302, 1, 130, 'viga', t => -150 + 78 * sin(t * .9 + PI)); o.por(V.gatilho(2230, () => Aviso('Carga suspensa. Espera ela passar, por cima ou por baixo.', 'amarela', 3.4))); onda(2560, -150, 5, 40, 24); o.por(V.bateria(2660, -70));
  Alto.predio(o, F, 2990, 2, 4, 1); o.por(V.foto(3088, -108, 4)); o.linha(3010, -108, 2, 24); o.linha(3150, -108, 2, 24); o.linha(2880, -120, 4, 22);
  o.por(V.base(3380)); onda(3300, -120, 7, 26, 26, 2);
  for (const [x, y, a, w, f] of [[3860, -190, 40, 1.5, 0], [4010, -110, 46, 1.3, 2], [4180, -210, 36, 1.7, 1], [4300, -130, 50, 1.4, 3]]) o.por(V.urubu(x, y, a, w, 46, f)); o.por(V.gatilho(3520, () => Aviso('Urubus na térmica. Desvia com calma.', 'amarela', 2.8))); onda(3640, -150, 12, 54, 28);
  Alto.antena(o, F, 4240, 150); o.por(V.foto(4240, -206, 5)); Alto.cabo(o, F, 4240, -148, 4560, -236, 20); Alto.antena(o, F, 4560, 238); onda(4330, -84, 7, 14); o.linha(4560, -276, 1); o.por(V.folha(4560, -272, 10));
  // térmica com vento
  o.por(V.placa(4700, 0, 'amarela', 'vento', null, 74)); o.por(V.gatilho(4640, () => Aviso('Vento forte. O drone sobe sozinho: solta mais.', 'amarela', 3))); o.por({ x: 4760, w: 420, y: 0, z: .7, p(h, F) { const J = F.J; if (J.x > 4760 && J.x < 5180) { J.sopra = .1; if (!this.s) { this.s = 1; Som.toca('vento'); } } }, d(c, F) { c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const u = resto(F.t * (.45 + .4 * fixo(i)) + fixo(i * 7), 1), x = 4760 + fixo(i + 3) * 400 + u * 40, Y = mix(20, -320, u), l = 22 + 26 * fixo(i * 5); c.strokeStyle = `rgba(255,255,255,${.55 * sin(u * PI)})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, Y); c.quadraticCurveTo(x + 5, Y - l * .5, x + 3, Y - l); c.stroke(); } } });
  Alto.grua(o, F, 4900, -302, 1, 60, 'viga', () => -246); Alto.grua(o, F, 5230, -302, -1, 110, 'carga', () => -262); onda(4800, -120, 13, 34, 28, 1); o.enfeite(4830, 4990, -50, 6, c => { for (const [x, k] of [[4850, 'azul'], [4870, 'verm'], [4860, 'verde']]) Enf.tambor(c, x, k === 'verde' ? -23 : 0, k); Enf.sacos(c, 4900, 0); Enf.manilha(c, 5010, 0); });
  Alto.predio(o, F, 5400, 2, 4, 2); o.por(V.foto(5498, -180, 6)); o.linha(5300, -180, 4, 22); o.linha(5590, -186, 3, 22); Alto.predio(o, F, 5760, 1, 4, 0); o.linha(5700, -70, 2, 24); o.linha(5790, -40, 3, 20); o.por(V.bateria(5690, -130));
  o.por(V.base(6090)); onda(5960, -130, 9, 36, 28);
  // dia bom também tem isca
  o.por(V.gatilho(6230, () => Aviso('Dia bom também tem isca. Passa reto.', 'mentira', 3.4))); o.por(V.isca(6540, -200, ISCAS[1], { dy: 52, w: 1.1 })); o.por(V.isca(6720, -110, ISCAS[3], { dy: 52, w: 1.1, f: 2 })); o.por(V.isca(6900, -200, ISCAS[6], { gira: 1.1, r: 46 })); o.por(V.isca(7060, -110, ISCAS[0], { dy: 60, w: 1.2, f: 1 })); onda(6470, -96, 4, 8, 24); onda(6640, -216, 4, 8, 24); onda(6820, -92, 4, 8, 24); onda(6990, -226, 4, 8, 24);
  Alto.tanque(o, F, 7330); Alto.grua(o, F, 7230, -302, 1, 100, 'carga', t => -214 + 42 * sin(t * 1.1)); o.arco(7240, -118, 3, 60, 10); o.por(V.foto(7560, -84, 7)); o.enfeite(7480, 7700, -60, 6, c => { for (let i = 0; i < 4; i++) fig(c, 'viga', 0, 7520 + i * 24, -8 - (i % 2) * 16); Enf.escav(c, 7630, 0); });
  Alto.grua(o, F, 7700, -302, 1, 120, 'viga', t => -160 + 90 * sin(t * 1.05)); Alto.grua(o, F, 8050, -302, -1, 60, 'carga', t => -170 + 86 * sin(t * 1.05 + 2.1)); Alto.grua(o, F, 8290, -302, -1, 120, 'viga', t => -160 + 90 * sin(t * 1.05 + 4.2)); onda(7760, -150, 14, 40, 28, 1); o.por(V.bateria(8260, -150));
  Alto.silos(o, F, 8440); Alto.chamine(o, F, 8640, 206); o.linha(8420, -204, 4, 22); o.linha(8600, -262, 4, 22); o.por(V.folha(8760, -80, 11)); o.linha(8790, -86, 3, 22); for (const [x, y, f] of [[8980, -230, 0], [9080, -90, 2]]) o.por(V.urubu(x, y, 34, 1.6, 46, f));
  Alto.predio(o, F, 9060, 2, 4, 1); o.linha(9070, -108, 8, 22); Alto.antena(o, F, 9420, 120); Alto.antena(o, F, 9700, 120); Alto.cabo(o, F, 9420, -118, 9700, -118, 30); onda(9400, -190, 11, 26, 28); o.por(V.foto(9560, -214, 8));
  o.por(V.base(9900)); onda(9780, -140, 10, 40, 27, 2);
  // chegada
  const X = VOO.fim; o.enfeite(X - 60, X + 70, -30, 40, c => fig(c, 'voo_pouso', 0, X + 2, 6), -.9); o.por(V.npc(X + 84, 0, 'ed1', 'controle', -1)); o.enfeite(X + 120, X + 190, -40, 6, c => fig(c, 'voo_maleta', 0, X + 132, 0), -.8); o.enfeite(X + 170, X + 300, -70, 6, c => fig(c, 'picape_carga', 0, X + 236, 0)); o.por(V.placa(X + 330, 0, 'verde', 'carro', null, 84, 'Alicia 1.600 km'));
  for (const [x, h, k] of [[300, 128, 'e'], [620, 120, 'd'], [1190, 104, 'a'], [2050, 90, 'd'], [2420, 118, 'e'], [2790, 104, 'a'], [3560, 124, 'd'], [3760, 110, 'e'], [4400, 100, 'a'], [6240, 126, 'e'], [6420, 104, 'd'], [6640, 120, 'a'], [6860, 100, 'c'], [7090, 124, 'd'], [7900, 104, 'e'], [8880, 118, 'a'], [9300, 100, 'd'], [10040, 126, 'e'], [10260, 112, 'a'], [X + 420, 130, 'd'], [X + 560, 116, 'e']]) o.enfeite(x - h * .6, x + h * .6, -h * 1.12, 5, c => Enf.arvore(c, x, 0, h, k, x % 3 ? 1 : -1), -3); for (const [x, h] of [[470, 168], [2020, 150], [3620, 170], [6330, 176], [6980, 160], [10150, 172]]) o.enfeite(x - 40, x + 40, -h * 1.1, 5, c => Enf.eucalipto(c, x, 0, h, x % 4 ? 'a' : 'b'), -3.2);
  F.bat = 1; F.fotos = []; F.pouso = 60; F.abismo = 999; o.fecha(); o.mato('canteiro', .7);
};

class Voo extends Fase {
  constructor() { super(3); this.batidas = 0; Object.assign(this.J, { chao: false, vb: EMPE ? 128 : 154, inc: .1 }); this.falta = 2.2; this.mira(1); }
  get anc() { return EMPE ? .7 : max(.76, min(.905, 304 / VH)); }
  placar() { Telas.conta(this.mao, '#nmao'); Telas.conta(this.guardou, '#ncofre'); Telas.km('Fotos', `${this.fotos.length} de ${VOO.alvo}`, 'azul'); Telas.botao(null); const b = $('#cbat'), n = ceil(this.bat * 100) + '%'; if ($('#nbat').textContent !== n) { $('#nbat').textContent = n; b.style.setProperty('--b', this.bat); b.classList.toggle('fraca', this.bat < .25); } }
  jogador(h) {
    const J = this.J; J.inv = max(0, J.inv - h); J.sopra = max(0, (J.sopra || 0) - h); J.chao = false; let cy = J.y - 24; const sobe = E.pulo || E.y < -.4;
    if (!this.saiu) { // parado na base esperando a primeira decolagem
      J.vx = J.vy = 0; J.y = 10 + sin(this.t * 3) * .4; if (this.t > .5 && !this.av1) { this.av1 = 1; Aviso(E.toque ? 'Segura Subir para voar. Solta para descer.' : 'Segura espaço para subir. Solta para descer.', 'verde', 5); } if (sobe) { this.saiu = 1; this.tS = this.t; E.pPulo = 0; Som.toca('drone'); treme(20); this.poeira(J.x, 0, 12); } Som.motor(0, 1, .5); return;
    }
    if (this.pousa) return this.pousando(h);
    const livre = this.trava <= 0, ex = livre ? E.x : 0, vm = J.vb + ex * (ex > 0 ? 62 : J.vb + 130), rec = J.recua > 0; if (ex < -.5) this.reU = 1; if (E.toque && !this.av2 && this.t - this.tS > 4.5) { this.av2 = 1; if (!this.reU) Aviso('Controle da esquerda: para a frente acelera, para trás dá ré.', 'verde', 4.6); } J.recua = max(0, (J.recua || 0) - h); const baixo = cy > -40 && !sobe;
    J.vx = chega(J.vx, rec ? -90 : vm, rec ? 7 : ex < 0 ? 3.6 : 2.8, h); let alvo = sobe && livre ? -164 : E.y > .4 ? 190 : 114; if (J.sopra > 0) alvo -= 104; if (this.bat <= 0) alvo = 90; J.vy = chega(J.vy, alvo, sobe ? 5.4 : 4.4, h); void baixo;
    J.x += J.vx * h; cy += J.vy * h; if (J.x < 24) { J.x = 24; J.vx = max(0, J.vx); } if (cy < VOO.teto) { cy = VOO.teto; J.vy = max(0, J.vy); } if (cy > -15) { cy = -15; J.vy = min(0, J.vy); if (this.quadroN % 9 === 0) this.poeira(J.x, 0, 1); }
    for (const b of this.bl) if (b.dur && J.x + VOO.hw > b.x && J.x - VOO.hw < b.x + b.w && cy + 9 > b.yl && cy - 7 < b.b) { const dx0 = J.x + VOO.hw - b.x, dx1 = b.x + b.w - J.x + VOO.hw, dy0 = cy + 9 - b.yl, dy1 = b.b - cy + 7, m = min(dx0, dx1, dy0, dy1); if (m === dy0) { cy -= dy0; J.vy = -130; } else if (m === dy1) { cy += dy1; J.vy = 130; } else if (m === dx0) { J.x -= dx0; J.recua = .42; } else { J.x += dx1; J.vx = 90; } J.y = cy + 24; this.fere(b.x + b.w / 2, 3, m === dx0); cy = J.y - 24; }
    J.y = cy + 24; J.f = 1; J.inc = chega(J.inc, lim(J.vx / 1250 + ((rec ? -90 : vm) - J.vx) / 560, -.42, .42) + J.vy / 1100, 7, h); this.bat = max(0, this.bat - h / 68); if (this.bat < .25 && !this.avB) { this.avB = 1; Som.toca('fraca'); Aviso('Bateria fraca. Pega a próxima verde.', 'amarela', 3); }
    if (this.bat <= 0 && !this.volta) { this.volta = 1; this.escuro = 1.6; Som.toca('queda'); this.trava = .9; this.depois(.12, () => { J.x = this.pouso; J.y = -96; J.vx = J.vy = 0; J.inv = 1.4; this.bat = 1; this.avB = this.volta = 0; this.mira(1); Aviso('Voltou para a base, trocou a bateria e saiu de novo.', 'azul', 3.4); }); }
    Som.motor(lim((sobe ? .75 : .42) + abs(J.vy) / 900), 1, .5); if (J.x > VOO.fim - 470 && !this.pousa) { this.pousa = 1; this.trava = 1e9; Aviso(0); }
  }
  pousando(h) { // piloto automático até a base
    const J = this.J, X = VOO.fim, d = X - J.x; let cy = J.y - 24; if (this.pousa === 1) { J.vx = chega(J.vx, lim(d * 1.5, -160, 160), 4, h); const y = d > 60 ? -92 : -60; J.vy = chega(J.vy, lim((y - cy) * 2, -150, 150), 4, h); if (abs(d) < 3 && abs(J.vx) < 8) this.pousa = 2; } else if (this.pousa === 2) { J.vx = chega(J.vx, d * 3, 5, h); J.vy = chega(J.vy, cy < -26 ? 46 : 20, 4, h); if (cy > -14.4) { cy = -14.4; J.vx = J.vy = 0; J.x = X; this.pousa = 3; this.tp = this.t; Som.toca('cai', 260); treme(26); this.poeira(X, 0, 14); Aviso('Levantamento entregue. Folga liberada.', 'verde', 3); this.faisca(X, -30, '#ffe27a', 16, 120); this.guardou += this.mao; this.mao = 0; } }
    J.x += J.vx * h; cy += J.vy * h; J.y = cy + 24; J.inc = chega(J.inc, J.vx / 900, 6, h); Som.motor(this.pousa === 3 ? 0 : .4, this.pousa < 3, .5); if (this.pousa === 3 && this.t - this.tp > 2.4 && !this.acabou) { this.acabou = 1; const n = this.fotos.length; Jogo.fimDeFase(this, [['Fotos', `${n} de ${VOO.alvo}`], ['Ocorrência', this.batidas ? `${this.batidas} esbarrão${this.batidas > 1 ? 'es' : ''}`.replace('ãoes', 'ões') + '. O drone aguentou.' : 'Nenhum esbarrão. Voo limpo.']], this.fotos.filter(f => f.k)); }
  }
  fere(de, n = 3) { const J = this.J; if (J.inv > 0 || this.acabou || this.pousa) return; J.inv = 1.2; this.batidas++; this.treme = .5; treme(45); Som.toca('batida'); this.perde(n); this.faisca(J.x, J.y - 24, '#ffd58a', 9, 110); if (this.batidas === 1) Aviso('Esbarrou. As hélices são protegidas, segue o voo.', 'amarela', 2.8); }
  morde(e) { const J = this.J; if (J.inv > 0) return; super.morde(e); this.bat = max(.12, this.bat - .3); }
  cai() { }
  passoFerro() { }
  fotografa(e, x, y) { Som.toca('foto'); treme(18); this.clica = { n: e.n, x, y, q: 0 }; this.pt.push({ txt: FOTOS[e.n - 1], x, y: y - 40, vx: 0, vy: -26, v: 1.1, t: -.12, r: 12, cor: '#ffffff' }); this.fotos.push({ n: e.n, k: null }); }
  mira(h) { const J = this.J, c = this.cam, tudo = h >= 1, X = min(J.x - VW * (this.olha = tudo ? .27 : chega(this.olha ?? .27, (J.vx || 0) < -24 ? .6 : .27, 1.7, h)) + (J.vx || 0) * .1, VOO.fim + 380 - VW); c.x = tudo ? X : chega(c.x, X, 5, h); c.y = -VH * this.anc; c.vy = 0; }
  desenhaHeroi(c) {
    const J = this.J, x = J.x, y = J.y - 24, on = this.saiu && this.pousa !== 3, k = lim(round(4 + J.inc * 8), 0, 8), tr = on ? sin(this.t * 41) * .5 : 0; if (this.bat < .25 && resto(this.t, .5) < .25) { c.globalCompositeOperation = 'lighter'; brilho(c, x, y, 40, '#ff5a43', .5); c.globalCompositeOperation = 'source-over'; } fig(c, 'drone_g', on ? k : 4, x, y + tr, 1.06);
    if (on) { const v = this.t * 60; c.globalAlpha = .3; for (const [q, dy, e] of [[-20, -9, 1], [18, -9, 1], [-13, -12.4, .9], [23, -12.4, .9]]) { const ca = cos(J.inc), sa = sin(J.inc); c.save(); c.translate(x + q * ca - dy * sa * .9, y + q * sa + dy * ca); c.rotate(J.inc); bola(c, 0, 0, (12 + sin(v + q) * .8) * e, 1.8, '#f2faff'); c.restore(); } c.globalAlpha = 1; }
  }
  desenha(c) {
    if (this.clica && !this.clica.q) this.clica.q = 1; // um quadro limpo, sem a mira, e no seguinte a foto
    else if (this.clica) { const q = this.clica, f = this.fotos.find(a => a.n === q.n); this.clica = null; this.pisca = .55; this.corPisca = '#ffffff'; if (f && this.jaFoi) { const w = 132, h = 96, k = document.createElement('canvas'); k.width = 176; k.height = 128; const sx = lim((q.x - this.jaFoi[0] - w / 2) * S, 0, max(0, tela.width - w * S)), sy = lim((q.y - this.jaFoi[1] - h * .42) * S, 0, max(0, tela.height - h * S)); try { k.getContext('2d').drawImage(tela, sx, sy, w * S, h * S, 0, 0, 176, 128); f.k = k; } catch (e) { } } }
    super.desenha(c); this.jaFoi = [this.cam.x, this.cam.y]; const n = this.fotos.length; if (n && this.nf !== n) { this.nf = n; this.tf = this.t; } if (n && this.t - this.tf < 2.1) { // a foto revelada passa no canto
      const u = this.t - this.tf, f = this.fotos[n - 1], e = mola(lim(u * 2.6)), sai = lim((u - 1.7) * 2.5), x = VW - (EMPE ? 70 : 92), y = (EMPE ? 190 : 118) - sai * 160; c.save(); c.translate(x, y); c.rotate(.07); c.scale(e, e); ret(c, -45, -32, 94, 82, 2, 'rgba(20,16,30,.3)'); ret(c, -47, -36, 94, 82, 2, '#fffdf4'); if (f.k) c.drawImage(f.k, -42, -31, 84, 61); escreve(c, FOTOS[f.n - 1], 0, 38, 10.4, '#1d1a16'); c.restore();
    }
  }
  sai() { super.sai(); }
}
