'use strict';
/* Motor das fases a pé: física, câmera, luz, maré e tudo que dá para tocar */
const PESO = [{ v: 184, h: 82 }, { v: 170, h: 71 }, { v: 160, h: 65 }, { v: 151, h: 59 }], GSOBE = 1500, GDESCE = 2050, CICLO = 70.8, PASSADA = 37; // comprimento de um ciclo de corrida e de caminhada
const topo = (b, x) => b.yl === b.yr ? b.yl : mix(b.yl, b.yr, lim((x - b.x) / b.w));
const vinheta = c => c.drawImage(guardaFixa('vinheta', 160, 90, g => { const d = g.createRadialGradient(80, 42, 40, 80, 45, 100); d.addColorStop(0, 'rgba(20,8,24,0)'); d.addColorStop(1, 'rgba(20,8,24,.26)'); g.fillStyle = d; g.fillRect(0, 0, 160, 90); }), 0, 0, VW, VH);
const FOLHAS = [
  'RDO 01. Clima: sol forte. Efetivo: 1, você.',
  'RDO 02. Ocorrência: saudade. Não parou a obra.',
  'RDO 03. Observação: quem fez cinco sistemas no tempo livre termina o que quiser.',
  'RDO 04. Turno da noite. Esse ninguém assina, mas conta.',
  'RDO 05. Caiu? Registra e segue. Recaída não apaga o avanço físico.',
  'RDO 06. Pedir ajuda também é serviço executado.',
  'RDO 07. Frente liberada. Peso na perna: zero.',
  'RDO 08. Família em campo. Serviço do dia: almoço.',
  'RDO 09. Restrição removida: distância.',
];
const ISCAS = ['só mais uma', 'hoje vai', 'tá quase', 'só hoje', 'ninguém vai saber', 'você recupera', 'a última'];

class Fase {
  constructor(cap) {
    Object.assign(this, { cap, t: 0, bl: [], en: [], dz: [], pt: [], mao: 0, guardou: 0, x0: -200, x1: 2000, abismo: 260, trava: 0, treme: 0, pisca: 0, corPisca: '#fff', escuro: 0, lento: 0, quadroN: 0, agenda: [], luzes: [], perto: null, acabou: 0, flores: 0, folhasAqui: 0, mordidas: 0, quedas: 0, amanhece: 0 });
    this.J = { x: 0, y: 0, vx: 0, vy: 0, f: 1, h: 46, chao: true, coiote: 0, duplo: false, pulou: false, fase: 0, sx: 1, sy: 1, inv: 0, peso: 0, bl: null, seg: [0, 0], segT: 0, prot: 0, resp: 0, ar: 0, pose: null, parado: 0, passoSom: 0, dist: 0, pousou: 9 }; this.an = { a: 'parado', u: 0, v: null, vu: 0, k: 1, t: 0 };
    this.cam = { x: 0, y: 0, vy: 0, ox: 0, chaoY: 0 }; this.ferro = { x: 0, y: 0, vx: 0, vy: 0, a: 0, solto: 0, dano: 0 };
    this.nome = 'fase'; Niveis[cap](this); const J = this.J; J.seg = [J.x, J.y]; this.ferro.x = J.x - 26; this.ferro.y = J.y - 11; this.cam.chaoY = J.y; this.mira(1); this.en.forEach(e => (e.perigo || e.viva) && e.p(0, this));
  }
  depois(s, f) { this.agenda.push([this.t + s, f]); }
  get anc() { return EMPE ? .5 : .73; }
  /* ---------- colisão ---------- */
  chaoEm(x, y, d = 500) { let r = Infinity; for (const b of this.bl) if (x > b.x && x < b.x + b.w && !b.off) { const t = topo(b, x); if (t >= y - 6 && t < r && t < y + d) r = t; } return r; }
  andaX(o, d, hw) {
    o.x += d; for (const b of this.bl) {
      if (b.uma || b.off || o.x + hw <= b.x || o.x - hw >= b.x + b.w) continue; const t = topo(b, lim(o.x, b.x, b.x + b.w)); if (o.y <= t + .01 || o.y - o.h >= b.b) continue;
      if (o.y - t <= (o.chao ? 10 : 5)) { o.y = t; continue; } if (o.x < b.x + b.w / 2) o.x = b.x - hw; else o.x = b.x + b.w + hw; o.vx = 0;
    }
    if (o.x < this.x0 + hw) { o.x = this.x0 + hw; o.vx = 0; } if (o.x > this.x1 - hw) { o.x = this.x1 - hw; o.vx = 0; }
  }
  andaY(o, d, hw) {
    const y0 = o.y, era = o.chao; o.y += d; let m = null, mt = Infinity;
    for (const b of this.bl) {
      if (b.off || o.x + hw - 1.5 <= b.x || o.x - hw + 1.5 >= b.x + b.w) continue; const t = topo(b, lim(o.x, b.x, b.x + b.w));
      if (o.vy >= 0) { const folga = (b.uma ? era ? 10 : 4 : 7) + abs(b.dy || 0); if (y0 <= t + folga && o.y >= t && t < mt) { mt = t; m = b; } else if (era && !m && t > o.y && t < o.y + 9 && t < mt) { mt = t; m = b; } }
      else if (!b.uma && y0 - o.h >= b.b - 5 && o.y - o.h < b.b && o.y > b.b) { o.y = b.b + o.h; o.vy = 0; }
    }
    if (m) { o.y = mt; const v = o.vy; o.vy = 0; o.bl = m; if (!era) { o.chao = true; return v; } } else { o.chao = false; o.bl = null; } return 0;
  }
  /* ---------- passo ---------- */
  passo(h) {
    if (this.lento > 0) { this.lento -= h; h *= .28; }
    this.t += h; const J = this.J; if (this.agenda.length) { const v = this.agenda.filter(a => a[0] <= this.t); if (v.length) { this.agenda = this.agenda.filter(a => a[0] > this.t); for (const a of v) a[1](); } } this.treme = max(0, this.treme - h * 2.4); this.pisca = max(0, this.pisca - h * 2.6); this.escuro = max(0, this.escuro - h * 2.2); E.pPulo -= h; E.pAcao -= h; this.trava = max(0, this.trava - h); if (this.ouve > 0) { this.ouve -= h; this.trava = this.ouve; if (E.pPulo > 0) this.ouve = this.trava = 0; } // para e escuta; quem tem pressa toca em Pular
    for (const b of this.bl) if (b.mv) { const [x, y] = b.mv(this.t); b.dx = x - b.x; b.dy = y - b.yl; b.x = x; b.yl = b.yr = y; b.b = y + (b.esp || 10); }
    if (J.chao && J.bl && J.bl.mv && !J.bl.off) { J.x += J.bl.dx; J.y += J.bl.dy; }
    const yA = J.y; if (this.cena) this.cena(h); this.jogador(h); if (this.mare) this.passoMare(h); if (this.lagos && J.y > yA) for (const L of this.lagos) if (yA - 8 <= L.y && J.y - 8 > L.y && J.x > L.x && J.x < L.x + L.w) this.mergulho(J.x, L.y);
    this.perto = null; for (const e of this.en) if (!e.fora) { if (e.p) e.p(h, this); if (e.acao && !this.trava && abs(e.x - J.x) < (e.raio || 30) && abs(e.y - J.y) < 60) { const a = typeof e.acao === 'function' ? e.acao(this) : e.acao; if (a) this.perto = e, e.rot = a; } }
    if (this.quadroN % 90 === 0) this.en = this.en.filter(e => !e.fora);
    if (this.perto && !this.mare) { if (E.pAcao > 0) { E.pAcao = 0; this.perto.usa && this.perto.usa(this); } if (E.acao && this.perto.segura) this.perto.segura(h, this); }
    this.passoFerro(h); this.particulas(h); this.quadroN++;
    if (J.y > this.abismo + (this.abX ? this.abX(J.x) : 0)) this.cai(); this.mira(h);
  }
  jogador(h) {
    const J = this.J, p = PESO[J.peso], agua = this.mare ? this.mare.niv : 0, lig = this.trava > 0 || this.acabou || J.pose; J.inv = max(0, J.inv - h); J.coiote = max(0, J.coiote - h);
    const ix = lig ? (J.vai || 0) : J.resp > .3 ? 0 : E.x, vm = p.v * (1 - .72 * agua) * (J.mole > 0 ? .45 : 1) * (J.vai ? .52 : 1); J.mole = max(0, (J.mole || 0) - h);
    const pl = this.plana && !lig && !J.chao && E.pulo && (J.vy > -60 || J.vento || J.pla > .5); if (pl && J.pla < .1) Som.toca('sombrinha'); J.pla = J.chao || !pl ? chega(J.pla || 0, 0, 26, h) : chega(J.pla || 0, 1, 18, h); // sombrinha aberta
    J.vx = anda(J.vx, ix * vm * (pl ? 1.08 : 1) + (J.leva || 0), (ix || J.leva ? (J.chao ? 1350 : 980) : (J.chao ? 1700 : 640)) * h); J.leva = 0; if (abs(ix) > .2) J.f = sign(ix);
    if (!lig && E.pPulo > 0 && agua < .4) {
      if (J.chao || J.coiote > 0) { J.vy = -sqrt(2 * GSOBE * p.h); J.chao = false; J.coiote = 0; E.pPulo = 0; J.pulou = true; J.sx = .92; J.sy = 1.1; Som.toca('pulo', J.peso); this.poeira(J.x, J.y, 4); }
      else if (J.peso === 0 && J.duplo && !this.plana) { J.duplo = false; J.vy = -sqrt(2 * GSOBE * 66); E.pPulo = 0; J.pulou = true; J.gira = 1; Som.toca('duplo'); for (let i = 0; i < 9; i++) this.pt.push({ x: J.x, y: J.y, vx: (i - 4) * 26, vy: 26 + abs(i - 4) * -5, g: 0, v: .4, t: 0, r: 2.4, luz: 1, cor: '#ffe9a8' }); }
    }
    if (J.pulou && !E.pulo && J.vy < -150 && !J.vento) { J.vy = -150; J.pulou = false; } if (J.vy >= 0) J.pulou = false; J.vento = 0;
    J.vy = min(J.vy + (J.vy < 0 ? GSOBE : GDESCE) * (this.grav || 1) * (1 - .8 * agua) * (pl ? .4 : 1) * h, agua > .4 ? 70 : this.grav ? 420 : 610); if (pl && J.vy > 60) J.vy = chega(J.vy, 60, 11, h);
    this.andaX(J, J.vx * h, 7); const era = J.chao, v = this.andaY(J, J.vy * h, 7);
    if (era && !J.chao && J.vy >= 0) J.coiote = .1;
    if (J.chao) { J.duplo = true; J.gira = 0; if (v > 130) { J.pousou = 0; J.sx = 1 + min(.13, v / 4200); J.sy = 1 - min(.12, v / 4400); this.poeira(J.x, J.y, v > 330 ? 7 : 3); Som.toca('cai', v); if (J.bl.pisou) J.bl.pisou(this, v); } else if (!era && J.bl.pisou) J.bl.pisou(this, v); }
    J.pousou += h; J.sx = chega(J.sx, 1, 13, h); J.sy = chega(J.sy, 1, 13, h); if (J.gira > 0) J.gira = max(0, J.gira - h * 2.9);
    if (J.chao && abs(J.vx) > 12) { const d0 = J.dist, ci = (abs(J.vx) > 95 ? CICLO : PASSADA) / 2; J.dist += abs(J.vx) * h; if (floor(J.dist / ci + .1) !== floor(d0 / ci + .1)) { Som.toca('passo'); if (abs(J.vx) > 100) this.poeira(J.x - J.f * 5, J.y, 1); } J.parado = 0; } else J.parado += h;
    J.segT += h; if (J.chao && J.segT > .2 && !J.bl.mv && !J.bl.some && !J.bl.molha && J.x > J.bl.x + 15 && J.x < J.bl.x + J.bl.w - 15 && !J.inv) { J.segT = 0; if (!this.en.some(e => e.perigo && abs(e.x + (e.w || 0) / 2 - J.x) < 46 + (e.w || 0) / 2)) J.seg = [J.x, J.y]; }
  }
  mergulho(x, y) { Som.toca('agua'); treme(25); for (let i = 0; i < 22; i++) { const u = fixo(i + this.t) * 2 - 1; this.pt.push({ x: x + u * 14, y: y - 2, vx: u * 120, vy: -120 - 190 * (1 - abs(u)) * (.5 + .5 * fixo(i * 3)), g: 760, v: .75, t: 0, r: 1.5 + 1.6 * fixo(i * 5), cor: i % 3 ? '#e4fdff' : '#8fe0ea' }); } const q = this.quedas; this.depois(.42, () => { if (this.quedas === q && this.J.y > y + 10) this.cai(); }); }
  cai() { if (this.caindo) return; this.caindo = 1; this.quedas++; Som.toca('queda'); this.escuro = 1.5; const J = this.J; [J.x, J.y] = J.seg; J.vx = J.vy = 0; J.inv = 1; this.trava = .35; if (this.fera) { this.fera.x = J.x - 340; this.fera.foge = 0; } this.perde(2, 1); this.ferro.x = J.x - J.f * 16; this.ferro.y = J.y - 30; this.ferro.vx = this.ferro.vy = 0; this.mira(1); this.depois(.06, () => { this.caindo = 0; }); }
  perde(n, quieto) { const k = min(n, this.mao); this.mao -= k; for (let i = 0; i < min(k, 8); i++) this.pt.push({ x: this.J.x, y: this.J.y - 30, vx: (fixo(i + this.t) - .5) * 260, vy: -160 - 120 * fixo(i * 3 + this.t), g: 900, v: .9, t: 0, [this.peca || 'tj']: 1, a: i }); if (k && !quieto) Som.toca('perde'); return k; }
  fere(de, n = 5) {
    const J = this.J; if (J.inv > 0 || this.acabou) return; J.inv = 1.5; J.vx = (J.x < de ? -1 : 1) * 170; J.vy = -210; J.chao = false; this.treme = .5; treme(45); Som.toca('bate');
    if (J.prot) { J.prot = 0; if (!this.falouCap) { this.falouCap = 1; Aviso('O capacete segurou essa. Valeu, mãe.', 'verde', 3); } } else this.perde(n);
  }
  morde(e) {
    const J = this.J; if (J.inv > 0) return; J.inv = 1.3; J.mole = .8; const k = this.perde(6); this.mordidas++; this.pisca = .75; this.corPisca = '#0b1a06'; this.treme = .6; treme([30, 40, 60]); Som.toca('morde');
    Aviso(this.mordidas === 1 ? (k ? `Prometeu e levou ${k} tijolo${k > 1 ? 's' : ''}. Ela sempre leva.` : 'Prometeu, e não tinha nada ali.') : this.mordidas === 2 ? 'De novo. Não tem isca boa, tem anzol.' : k ? `Menos ${k}. O que está no cofre continua seu.` : 'Nada. Sempre nada.', 'mentira', 3.2);
  }
  aviso(m) { Aviso(m, 'verde', 2.6 + m.length * .042); }
  /* bola de ferro */
  passoFerro(h) {
    const J = this.J, b = this.ferro, r = [6.5, 6.5, 9, 11.5][J.peso]; b.r = r; if (!J.peso && !b.solto) return; if (b.solto && b.solto > 6) return; if (b.solto) b.solto += h;
    b.vy += 1300 * h; b.h = r * 2; b.y += r; const q = { x: b.x, y: b.y, vx: b.vx, vy: b.vy, h: r * 2, chao: b.chao }; this.andaX(q, b.vx * h, r * .7); const v = this.andaY(q, b.vy * h, r * .7); if (v > 180) Som.toca('ferro', v); b.a += (q.x - b.x) / r; b.x = q.x; b.y = q.y - r; b.vx = q.vx * (q.chao ? 1 - 2.6 * h : 1); b.vy = q.vy; b.chao = q.chao;
    if (!b.solto) { const px = J.x - J.f * 2, py = J.y - 6, L = 30, dx = b.x - px, dy = b.y - py, d = hypot(dx, dy); if (d > L) { const k = (d - L) / d; b.x -= dx * k; b.y -= dy * k; b.vx = mix(b.vx, J.vx, .2) - dx * k * 5; if (dy > 0 || J.vy > 0) b.vy = mix(b.vy, J.vy, .3); if (d > 160) { b.x = px; b.y = py - 12; b.vx = b.vy = 0; } } }
  }
  poeira(x, y, n) { const cor = this.corPo || '#e9b087'; for (let i = 0; i < n; i++) this.pt.push({ x: x + (fixo(this.t * 9 + i) - .5) * 12, y: y - 1, vx: (fixo(this.t * 5 + i * 3) - .5) * 70, vy: -12 - 26 * fixo(this.t + i), g: 40, v: .45, t: 0, r: 2.2 + 2 * fixo(i + this.t), cor }); }
  faisca(x, y, cor, n = 8, f = 90) { for (let i = 0; i < n; i++) { const a = i / n * TAU + this.t; this.pt.push({ luz: 1, x, y, vx: cos(a) * f * (.5 + .6 * fixo(i + this.t)), vy: sin(a) * f * (.5 + .6 * fixo(i * 7 + this.t)) - 20, g: 160, v: .5, t: 0, r: 1.9, cor }); } }
  voa(x, y, X, Y, faz, i = 0, tipo = 'tj') { this.pt.push({ x, y, x0: x, y0: y, X, Y, v: .42, t: -i * .055, [tipo]: 1, faz, a: i }); }
  particulas(h) { for (const p of this.pt) { p.t += h; if (p.t < 0) continue; if (p.X !== undefined) { const u = lim(p.t / p.v), s = suave(u); p.x = mix(p.x0, p.X, s); p.y = mix(p.y0, p.Y, s) - sin(u * PI) * 34; if (u >= 1) { p.fora = 1; p.faz && p.faz(); } } else { p.vy += (p.g || 0) * h; p.x += p.vx * h; p.y += p.vy * h; if (p.t > p.v) p.fora = 1; } } if (this.pt.some(p => p.fora)) this.pt = this.pt.filter(p => !p.fora); }
  mira(h) {
    const J = this.J, c = this.cam, tudo = h >= 1, foco = this.foco; if (J.chao || J.y > c.chaoY || J.y < c.chaoY - 96) c.chaoY = tudo ? J.y : chega(c.chaoY, J.chao ? J.y : J.y > c.chaoY ? J.y : J.y + 96, J.y > c.chaoY + 60 ? 9 : 3.6, h);
    c.ox = tudo ? J.f * 30 : chega(c.ox, J.f * 30 + J.vx * .22, 2.1, h); const z = VW * (EMPE ? .44 : .4); let X = J.x + c.ox - z, Y = c.chaoY - VH * this.anc; if (foco) { X = mix(X, foco.x - VW / 2, foco.k); Y = mix(Y, foco.y - VH * .55, foco.k); }
    X = lim(X, this.x0, max(this.x0, this.x1 - VW)); c.x = tudo ? X : chega(c.x, X, 9, h); c.y = tudo ? Y : chega(c.y, Y, 9, h); c.vy = -c.y - VH * this.anc;
  }
  /* ---------- maré: a vontade que vem em onda ---------- */
  comecaMare(n, ciclos) { this.mare = { n, t: 0, ciclos, dur: 3 + ciclos * 5.4, niv: 0, bolha: 30, ok: .25, tira: 0, u: 0 }; this.J.vx = 0; Som.mare(1); Aviso(n === 1 ? 'Vem uma onda. Não corre e não discute com ela. Só respira no ritmo.' : n === 2 ? 'Essa é mais forte. Mesmo jeito: respira e deixa passar.' : 'A maior de todas. Você já sabe o que fazer.', 'azul', 4.6); }
  passoMare(h) {
    const m = this.mare, J = this.J; m.t += h; m.niv = faixa(0, 2.6, m.t) * (1 - faixa(m.dur - 2.2, m.dur, m.t)); const q = m.t - 2.6; m.u = q < 0 ? -1 : resto(q, 5.4); m.puxa = m.u >= 0 && m.u < 2.5; const vale = q > 0 && m.t < m.dur - 1.8;
    if (vale) m.ok = chega(m.ok, E.acao === m.puxa ? 1 : 0, E.acao === m.puxa ? 1.5 : .9, h); J.resp = chega(J.resp, m.niv > .3 ? 1 : 0, 6, h); J.ar = chega(J.ar, m.puxa ? 1 : 0, 2.2, h);
    m.bolha = chega(m.bolha, m.niv > .1 ? 36 + 44 * m.ok + J.ar * 15 : 0, 3, h); if (vale && m.puxa !== m.era) { m.era = m.puxa; Som.toca(m.puxa ? 'inspira' : 'solta'); if (m.puxa) treme(12); }
    m.tira += h; if (vale && m.ok < .22 && m.tira > 1.3) { m.tira = 0; if (this.perde(1)) this.treme = .15; }
    if (m.t > m.dur) { this.mare = null; J.resp = 0; J.ar = 0; Som.mare(0); Som.toca('passou'); treme(20); this.ondas = (this.ondas || 0) + 1; Aviso(m.n === 1 ? 'Passou. Ela sempre passa.' : m.n === 2 ? 'Passou também. Você nem saiu do lugar.' : 'Você não fez nada. E foi isso que venceu.', 'azul', 4.2); m.fim && m.fim(); if (this.depoisMare) this.depoisMare(m.n); }
  }
  /* ---------- desenho ---------- */
  arruma() { this.lista = [...this.dz, ...this.bl.filter(b => !b.mv && !b.some && b.tipo !== 'nada').map(b => ({ x0: b.x - 14, x1: b.x + b.w + 14, y0: min(b.yl, b.yr) - (b.guarda ? 32 : 18), y1: max(b.b, b.pe || 0, b.ch ? b.yl + 700 : -1e9) + 4, z: b.z || 0, d: (c, m) => Piso[b.tipo](c, b, m) }))].map((o, i) => (o.i = i, o.z = o.z || 0, o)).sort((a, b) => a.z - b.z || a.i - b.i); }
  mundo(c) { if (!this.lista) this.arruma(); const { x, y } = this.cam, X = x + VW, Y = y + VH; for (const o of this.lista) if (o.x0 < X + 10 && o.x1 > x - 10 && o.y0 < Y + 10 && o.y1 > y - 10) { c.save(); o.d(c, this.cam); c.restore(); } }
  /* qual quadro da pessoa mostrar agora */
  figura() {
    const J = this.J, t = this.t, A = this.an; let a, u; if (J.pose) { a = J.pose[0]; u = J.pose[1] ?? (a === 'liga' ? t / 2.4 : a === 'acena' ? t / .9 : a === 'flor' ? J.dist / PASSADA : t / 3.2); } else if (J.resp > .3) { a = 'respira'; u = J.ar; } else if (!J.chao) { if (J.gira > 0) { a = 'giro'; u = 0; } else if (J.pla > .3) { a = 'plana'; u = t / 1.7; } else { a = 'pulo'; u = inv(-430, 330, J.vy); } } else if (J.obra > 0) { a = 'obra'; u = t / 1.15; } else if (abs(J.vx) > 95) { a = 'corre'; u = J.dist / CICLO; } else if (abs(J.vx) > 10) { a = 'anda'; u = J.dist / PASSADA; } else if (J.pousou < .17) { a = 'cai'; u = J.pousou / .17; } else { a = 'parado'; u = t / 3.4; }
    if (a !== A.a) { A.v = A.a; A.vu = A.u; A.k = 0; A.a = a; } A.u = u; const dt = lim(t - A.t, 0, .05); A.t = t; A.k = min(1, A.k + dt / (a === 'giro' || A.v === 'giro' ? .01 : .075)); return A;
  }
  desenhaHeroi(c) { const J = this.J, A = this.figura(), t = this.t, o = { x: J.x, y: J.y, f: J.f, sx: J.sx, sy: J.sy, pisca: resto(t, 3.7) < .13 }; if (A.a === 'giro') o.gira = (1 - J.gira) * TAU; pessoa(c, this.vest, A.a, A.u, o); if (A.k < 1 && A.v && A.v !== 'giro' && A.a !== 'giro') { const g = c.globalAlpha; c.globalAlpha = g * (1 - A.k); pessoa(c, this.vest, A.v, A.vu, { ...o, gira: 0 }); c.globalAlpha = g; } }
  camada() { if (!this.cm) { this.cm = document.createElement('canvas'); this.cg = this.cm.getContext('2d'); } if (this.cm.width !== tela.width || this.cm.height !== tela.height) { this.cm.width = tela.width; this.cm.height = tela.height; } this.cg.setTransform(1, 0, 0, 1, 0, 0); this.cg.clearRect(0, 0, tela.width, tela.height); return this.cg; }
  sai() { for (const k of ['cm', 'veu']) if (this[k]) { this[k].width = this[k].height = 0; this[k] = null; } this.cg = null; }
  desenha(tl) {
    const cam = this.cam, J = this.J, t = this.t, y0 = VH * this.anc, tr = semMov() ? 0 : this.treme, noite = this.noite ? 1 - this.amanhece : 0; tl.setTransform(S, 0, 0, S, 0, 0); this.fundo(tl, cam, y0, t); this.luzes.length = 0; const c = noite > .02 ? this.camada() : tl; c.setTransform(S, 0, 0, S, 0, 0);
    c.save(); const tx = tr * 7 * sin(t * 61), ty = tr * 6 * cos(t * 53), px = v => round(v * S) / S; if (this.zoom) { const zy = VH * (this.zoomY || .6); c.translate(VW / 2, zy); c.scale(this.zoom, this.zoom); c.translate(-VW / 2, -zy); } c.translate(px(-cam.x + tx), px(-cam.y + ty)); this.mundo(c);
    const vis = e => e.sempre || (e.x + (e.w || 0) > cam.x - 130 && e.x < cam.x + VW + 130); for (const e of this.en) if (!e.fora && e.d && !(e.z > 0) && vis(e)) e.d(c, this);
    const ch = this.chaoEm(J.x, J.y - 4, 260); if (ch < 1e8 && !J.some) sombra(c, J.x - 4, ch + .6, 38 - min(20, (ch - J.y) * .14), .42 * max(.25, 1 - (ch - J.y) / 190));
    if (J.peso || (this.ferro.solto && this.ferro.solto < 6)) { const b = this.ferro; if (!b.solto) corrente(c, J.x - J.f * 1.5, J.y - 4, b.x, b.y, max(0, 30 - hypot(b.x - J.x, b.y - J.y + 5)) * .6, this.chaoEm((b.x + J.x) / 2, min(b.y, J.y) - 14)); ferro(c, b.x, b.y, b.r, b.a, b.dano); }
    if (!(J.inv > 0 && resto(t, .16) < .07 && !this.mare) && !J.some) this.desenhaHeroi(c); if (this.lagos) for (const L of this.lagos) if (J.y > L.y + 1 && J.x > L.x && J.x < L.x + L.w) { const x = max(L.x, J.x - 44); c.globalAlpha = .64; Enf.lago(c, x, L.y, min(L.x + L.w, J.x + 44) - x, L.h, t, -1); c.globalAlpha = 1; }
    for (const e of this.en) if (!e.fora && e.d && e.z > 0 && vis(e)) e.d(c, this);
    for (const p of this.pt) { if (p.t < 0) continue; if (p.tj) tijolo(c, p.x, p.y, p.X !== undefined ? .85 : 1 - p.t / p.v * .5, p.a + p.t * 7); else if (p.sm) fig(c, 'tr_semente', p.a + p.t * 11, p.x, p.y, p.X !== undefined ? .8 : 1 - p.t / p.v * .5); else if (p.gs) fig(c, 'girassol', 0, p.x, p.y, .6, 1, p.t * 5); else if (p.txt) { c.globalAlpha = lim((p.v - p.t) * 3); c.lineJoin = 'round'; c.font = letra(p.r); c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = 'rgba(40,16,10,.7)'; c.lineWidth = 3; c.strokeText(p.txt, p.x, p.y); escreve(c, p.txt, p.x, p.y, p.r, p.cor); c.globalAlpha = 1; } else if (p.luz) { c.globalCompositeOperation = 'lighter'; brilho(c, p.x, p.y, p.r * 3.2, p.cor, lim(1 - p.t / p.v)); c.globalCompositeOperation = 'source-over'; } else sopro(c, p.x, p.y, p.r * (1.5 + p.t * 2.4), p.cor, lim(1 - p.t / p.v) * .62); }
    c.restore(); if (noite > .02) { this.escurece(c, noite); tl.setTransform(1, 0, 0, 1, 0, 0); tl.drawImage(this.cm, 0, 0); tl.setTransform(S, 0, 0, S, 0, 0); tl.globalCompositeOperation = 'lighter'; for (const l of this.luzes) if (l.cor) brilho(tl, l.x - cam.x, l.y - cam.y, l.r * .85, l.cor, (l.f ?? .16) * noite * (this.mare ? 1 - this.mare.niv * .8 : 1)); tl.globalCompositeOperation = 'source-over'; } this.veus(tl);
  }
  tampa(w, h) { if (!this.veu || this.veu.width !== w || this.veu.height !== h) { if (!this.veu) this.veu = document.createElement('canvas'); this.veu.width = w; this.veu.height = h; } const g = this.veu.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); return g; }
  furo(g, x, y, r, a) { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(0,0,0,${a})`); d.addColorStop(.5, `rgba(0,0,0,${a * .78})`); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); }
  escurece(c, noite) { // a noite cobre só o que está na frente; as luzes abrem buracos nela
    const e = .25, w = ceil(VW * e), h = ceil(VH * e), g = this.tampa(w, h), cam = this.cam; g.fillStyle = `rgba(6,22,44,${.66 * noite})`; g.fillRect(0, 0, w, h); g.setTransform(e, 0, 0, e, 0, 0); g.globalCompositeOperation = 'destination-out'; for (const l of this.luzes) this.furo(g, l.x - cam.x, l.y - cam.y, l.r * 1.12, l.a ?? 1); g.globalCompositeOperation = 'source-over'; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.imageSmoothingEnabled = true; c.drawImage(this.veu, 0, 0, tela.width, tela.height); c.globalCompositeOperation = 'source-over';
  }
  veus(c) {
    const m = this.mare, cam = this.cam, J = this.J, t = this.t;
    if (m) {
      const e = .25, w = ceil(VW * e), h = ceil(VH * e), g = this.tampa(w, h); g.setTransform(e, 0, 0, e, 0, 0);
      if (m.niv > .01) { const sy = mix(VH + 20, J.y - cam.y - 190, m.niv); g.fillStyle = cai(g, 0, sy, 0, VH, 'rgba(22,132,150,.56)', [.4, 'rgba(6,66,92,.8)'], 'rgba(2,24,44,.94)'); g.beginPath(); g.moveTo(0, VH + 9); for (let x = 0; x <= VW + 8; x += 8) g.lineTo(x, sy + sin(x * .022 + t * 1.6) * 7 + sin(x * .051 - t * 2.3) * 3); g.lineTo(VW + 9, VH + 9); g.fill(); }
      if (m.bolha > 4) { g.globalCompositeOperation = 'destination-out'; const x = J.x - cam.x, y = J.y - cam.y - 24; g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, m.bolha, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; } c.imageSmoothingEnabled = true; c.drawImage(this.veu, 0, 0, VW, VH); this.desenhaMare(c);
    }
    if (this.porcima) this.porcima(c); vinheta(c);
    if (this.pisca > 0) { c.globalAlpha = lim(this.pisca); c.fillStyle = this.corPisca; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; } if (this.escuro > 0) { c.globalAlpha = lim(this.escuro); c.fillStyle = '#120d12'; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }
  }
  desenhaMare(c) {
    const m = this.mare, t = this.t, cam = this.cam, J = this.J, x = J.x - cam.x, y = J.y - cam.y - 24, sy = mix(VH + 20, J.y - cam.y - 190, m.niv); c.strokeStyle = 'rgba(196,246,232,.6)'; c.lineWidth = 1.6; c.beginPath(); for (let q = 0; q <= VW + 8; q += 8) c.lineTo(q, sy + sin(q * .022 + t * 1.6) * 7 + sin(q * .051 - t * 2.3) * 3); c.stroke();
    { const u = resto(m.t / 11 + .12, 1), f = floor(m.t / 11 + .12) % 2 ? -1 : 1, bx = VW * (f > 0 ? mix(-.35, 1.35, u) : mix(1.35, -.35, u)); c.save(); c.beginPath(); c.rect(0, 0, VW, VH); if (m.bolha > 4) c.arc(x, y, m.bolha + 1, 0, TAU, true); c.clip(); c.globalAlpha = .8 * m.niv; c.translate(bx, y - 26 + 30 * sin(t * .6)); c.scale(f, 1); bicho(c, 0, 0, .8 + m.n * .24, t, { boca: .5 + .5 * sin(t * 1.7), luz: .9 }); c.restore(); }
    c.globalAlpha = m.niv; const n = 3 + m.n * 2; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * (.22 + .03 * i) * (i % 2 ? 1 : -1), r = max(m.bolha + 20, 96 + 34 * sin(t * .7 + i * 2)), ix = x + cos(a) * r * 1.35, iy = y + sin(a) * r * .72; if (iy > sy + 8) { isca(c, ix, iy, t + i * 2, i % 2 ? null : ISCAS[(i + m.n * 2) % ISCAS.length], sy, .92 * m.niv); } }
    for (let i = 0; i < 22; i++) { const u = resto(t * (.16 + .1 * fixo(i)) + fixo(i + 5), 1), bx = fixo(i + 40) * VW + sin(t + i) * 8, by = VH - u * (VH - sy); if (by > sy + 6) { c.strokeStyle = 'rgba(200,250,238,.4)'; c.lineWidth = .9; c.beginPath(); c.arc(bx, by, 1 + 2.6 * fixo(i + 9), 0, TAU); c.stroke(); } } c.globalAlpha = 1;
    if (m.bolha > 6) { c.strokeStyle = 'rgba(224,255,246,.85)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, m.bolha, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, m.bolha - 5, -.9, -.35); c.stroke(); }
    if (m.u >= 0 && m.t < m.dur - 1.9) { const u = m.puxa ? m.u / 2.5 : 1 - (m.u - 2.5) / 2.9, r = 52 + 46 * suave(lim(u)); c.setLineDash([3, 5]); c.strokeStyle = m.puxa ? '#ffd27a' : '#9fe8dc'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.setLineDash([]); const s = m.puxa ? 'segura: puxa o ar' : 'solta: o ar vai embora'; c.font = letra(13); const w = c.measureText(s).width + 22; const Y = max(EMPE ? 120 : 108, y - 122); ret(c, x - w / 2, Y, w, 22, 11, 'rgba(3,26,34,.86)'); escreve(c, s, x, Y + 11.4, 13, m.puxa ? '#ffd27a' : '#9fe8dc'); }
  }
  roupa() { return this.vest; }
}
