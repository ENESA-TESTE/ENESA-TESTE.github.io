'use strict';
/* Figuras em 3D já prontas: carrega por fase, desenha e solta o que não usa mais */
const Arte = {
  im: {}, _p: {},
  carrega(src, n = 0) { return new Promise((ok, erro) => { const i = new Image(); i.decoding = 'async'; i.onload = () => { const f = () => ok(i); i.decode ? i.decode().then(f, f) : f(); }; i.onerror = () => n < 3 ? setTimeout(() => Arte.carrega(src, n + 1).then(ok, erro), 500 * (n + 1)) : erro(new Error('não abriu ' + src)); i.src = src + (n ? '?' + n : ''); }); },
  um(p) { if (Arte._p[p]) return Arte._p[p]; const l = FAIXA[p] ? [`img/${p}.webp`] : (PACOTE[p] || []).map((q, i) => `img/${p}-${i}.webp`); const r = Promise.all(l.map(s => Arte.carrega(s))).then(v => (Arte.im[p] = v)); r.catch(() => { delete Arte._p[p]; }); return Arte._p[p] = r; },
  pede(ps) { return Promise.all(ps.map(Arte.um)); }, tem(ps) { return ps.every(p => Arte.im[p]); },
  fica(ps) { for (const p in Arte.im) if (!ps.includes(p)) { delete Arte.im[p]; delete Arte._p[p]; } for (const [k, v] of _tg) if (!ps.includes(v.pac)) { v.width = v.height = 0; _tg.delete(k); } },
};
/* o que cada fase usa. 0 é a tela inicial e 9 é o Modo Onda */
const PACS = { 0: ['base', 'chao1', 'tit', 'bg_colinas', 'bg_usina', 'bg_euca'], 1: ['base', 'chao1', 'c1', 'bg_colinas', 'bg_usina', 'bg_euca'], 2: ['base', 'c2', 'laje', 'agua', 'bicho', 'bg_usina_n', 'bg_colinas', 'bg_usina', 'bg_euca'], 3: ['base', 'chao1', 'c3', 'ctl', 'bg_voo', 'bg_colinas'], 4: ['base', 'c4'], 5: ['base', 'c5', 'ala', 'fam', 'agua', 'bg_montes', 'bg_pedrazul', 'bg_mata'], 6: ['base', 'c5', 'ala', 'fam', 'c6', 'bg_montes', 'bg_pedrazul', 'bg_mata'], 7: ['base', 'c5', 'ala', 'fam', 'c7', 'agua', 'bg_montes', 'bg_pedrazul', 'bg_cafe', 'bg_mata'], 9: ['base', 'tit', 'agua', 'bicho'] };
const _tg = new Map();
/* n: nome, k: quadro, (x, y): ponto de apoio, e: tamanho, f: -1 vira, g: giro */
function fig(c, n, k, x, y, e = 1, f = 1, g = 0) {
  const F = FIG[n]; if (!F) return; const L = F.q.length, q = F.q[((k | 0) % L + L) % L], im = Arte.im[F.p]; if (!q || !im) return; const i = im[q[0]], w = q[3] / F.e, h = q[4] / F.e;
  if (f > 0 && !g && e === 1) c.drawImage(i, q[1], q[2], q[3], q[4], x + q[5], y + q[6], w, h); else { c.save(); c.translate(x, y); if (g) c.rotate(g); c.scale(e * f, e); c.drawImage(i, q[1], q[2], q[3], q[4], q[5], q[6], w, h); c.restore(); }
}
const temFig = n => !!(FIG[n] && Arte.im[FIG[n].p]);
/* cópia pintada de uma figura (silhuetas, sombras). reduz: quanto encolher */
function tingida(n, cor, a, reduz = .5) { const k = n + cor + a; let r = _tg.get(k); if (r) return r; const F = FIG[n], im = F && Arte.im[F.p]; if (!im) return null; let W = 0, H = 0; for (const q of F.q) { W += ceil(q[3] * reduz) + 2; H = max(H, ceil(q[4] * reduz)); } r = document.createElement('canvas'); r.width = W; r.height = H; const g = r.getContext('2d'); r.pos = []; let x = 0; for (const q of F.q) { const w = ceil(q[3] * reduz), h = ceil(q[4] * reduz); g.drawImage(im[q[0]], q[1], q[2], q[3], q[4], x, 0, w, h); r.pos.push([x, w, h]); x += w + 2; } g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = cor; g.fillRect(0, 0, W, H); r.pac = F.p; _tg.set(k, r); return r; }
function figT(c, n, k, x, y, cor, a, e = 1, f = 1, reduz = .5) { const t = tingida(n, cor, a, reduz); if (!t) return; const F = FIG[n], L = F.q.length; k = ((k | 0) % L + L) % L; const q = F.q[k], p = t.pos[k]; c.save(); c.translate(x, y); c.scale(e * f, e); c.drawImage(t, p[0], 0, p[1], p[2], q[5], q[6], q[3] / F.e, q[4] / F.e); c.restore(); }
/* trecho vertical de uma figura comprida: do ponto a ao ponto b do modelo, colado em x */
function trecho(c, n, a, b, x, y, ya, yb) { // nunca lê fora do recorte: no vizinho mora outra figura
  const F = FIG[n], im = F && Arte.im[F.p]; if (!im) return; const q = F.q[0], e = F.e, a1 = max(a, q[5]), b1 = min(b, q[5] + q[3] / e), t0 = max(ya ?? -1e9, q[6]), t1 = min(yb ?? 1e9, q[6] + q[4] / e); if (b1 <= a1 || t1 <= t0) return; c.drawImage(im[q[0]], q[1] + (a1 - q[5]) * e, q[2] + (t0 - q[6]) * e, (b1 - a1) * e, (t1 - t0) * e, x + a1 - a, y + t0, b1 - a1, t1 - t0);
}
/* chão: a figura tem 480 de comprimento, com as duas pontas, e o miolo repete a cada 320. Cada bloco começa pela ponta esquerda,
   segue repetindo e troca para a ponta direita na coluna em que as duas partes são mais parecidas */
const GRADE = { canteiro: 0, laje: 40, pedra: 32, areia: 0, lua: 0, grama: 0 };
function planoChao(b, tipo) {
  if (b._pl && b._pl.tipo === tipo) return b._pl; const g = GRADE[tipo], E = !b.le, R = !b.ld, viz = b.viz && b.viz.tipo === tipo ? planoChao(b.viz, tipo) : null, m0 = E ? 0 : viz ? viz.fim : 80 + resto(b.x, 320), M = u => { const m = m0 + u; return m <= 400 && E ? m : 80 + resto(m - 80, 320); }; let W = b.w, k = 0;
  if (R) { if (g) { const f = resto(m0 + W - 160, g); W += f < g / 2 ? -f : g - f; } const C = COSTURA[tipo], n = v => lim(round(v / 2.5), 0, 191), dif = (p, q) => { let d = 0; for (let j = -2; j < 3; j++) { const a = C[lim(n(p) + j, 0, 191)], z = C[lim(n(q) + j, 0, 191)]; for (let i = 0; i < a.length; i++) d += abs(a.charCodeAt(i) - z.charCodeAt(i)); } return d; }; let bm = 1e9; const lo = min(16, W * .3), hi = min(W - lo, 330); for (let q = lo; q <= hi; q += 2.5) { const d = dif(M(W - q), 480 - q) + (q < 24 ? 30 : 0); if (d < bm) { bm = d; k = q; } } }
  return b._pl = { tipo, W, k, M, E, R, sx: b.w / W, fim: M(W) };
}
function faixaChao(c, n, b, y, ya, yb) {
  const F = FIG[n], im = F && Arte.im[F.p]; if (!im) return; const { W, k, M, E, R, sx } = planoChao(b, n.slice(3)), q = F.q[0], e = F.e, y0 = (ya - q[6]) * e, h = (yb - ya) * e, T = (a, z, u) => c.drawImage(im[q[0]], q[1] + (a - q[5]) * e, q[2] + y0, (z - a) * e, h, b.x + u * sx, y + ya, (z - a) * sx, h / e); let u = E ? -12 : 0; const f = W - k + (R ? 0 : .9); /* passa um tiquinho por baixo do vizinho, para não abrir fresta */
  while (u < f - .01) { const m = u < 0 ? u : M(u), l = min(f - u, (E && u < 1 ? 400 : 400.01) - m); T(m, m + l + (u + l < f - .02 ? .4 : 0), u); u += l; }
  if (R) { const o = c.globalAlpha, s = 480 - k, w = min(10, f * .4); T(s, 492, f); for (let i = 0; i < 5; i++) { c.globalAlpha = o * (1 - (i + 1) / 6); T(s - (i + 1) * w / 5, s - i * w / 5 + .15, f - (i + 1) * w / 5); } c.globalAlpha = o; }
}
function terreno(c, tipo, b, cam) { // topo, frente e, se precisar, a parte funda
  const inc = (b.yr - b.yl) / b.w; c.save(); if (inc) c.transform(1, inc, 0, 1, 0, -b.x * inc); const y = b.yl, alt = (b.ch ? max(b.b, b.yl + 700) : b.b) - min(b.yl, b.yr); if (alt < 84 || b.corta) { c.beginPath(); c.rect(b.x - 14, y - 20, b.w + 28, alt + 20); c.clip(); }
  const pe = cam ? cam.y + VH + 20 + abs(inc) * b.w - y : 420; if (alt > 80) { let o = 0, a = 84; for (let i = 0; i < 6 && a + o < min(alt, pe); i++) { faixaChao(c, 'pr_' + tipo, b, y + o, a, 200.6); o += 158; a = 42; } } faixaChao(c, 'ch_' + tipo, b, y, -16, 86); c.restore();
  if (alt > 90 && !b.corta && !b.claro) { const g = c.createLinearGradient(0, y + 60, 0, y + 380); g.addColorStop(0, 'rgba(24,12,18,0)'); g.addColorStop(1, 'rgba(24,12,18,.42)'); c.fillStyle = g; const xa = round((b.x - (b.le ? 0 : 2)) * S) / S, xb = round((b.x + b.w - (b.ld ? 0 : 1)) * S) / S; c.fillRect(xa, y + 60 + max(0, inc * b.w), xb - xa, max(0, min(alt, pe) - 60)); }
}
/* tubo com volume */
function cano(c, x0, y0, x1, y1, l, a, b, d) { c.lineCap = 'butt'; const h = abs(y1 - y0) > abs(x1 - x0), ox = h ? 1 : 0, oy = h ? 0 : 1; risca(c, a, l, x0, y0, x1, y1); risca(c, b, l * .62, x0 + ox * l * .1, y0 - oy * l * .1, x1 + ox * l * .1, y1 - oy * l * .1); risca(c, d, l * .2, x0 + ox * l * .2, y0 - oy * l * .22, x1 + ox * l * .2, y1 - oy * l * .22); }
function sombra(c, x, y, w, a = .34) { const k = guardaFixa('sombra', 64, 24, g => { const d = g.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, 'rgba(24,10,14,1)'); d.addColorStop(.5, 'rgba(24,10,14,.62)'); d.addColorStop(1, 'rgba(24,10,14,0)'); g.translate(32, 12); g.scale(32, 12); g.fillStyle = d; g.fillRect(-1, -1, 2, 2); }); const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(k, x - w / 2, y - w * .11, w, w * .22); c.globalAlpha = o; }
function guardaFixa(nome, w, h, faz) { let r = _fg.get(nome); if (!r) { r = document.createElement('canvas'); r.width = w; r.height = h; faz(r.getContext('2d')); r.ger = -1; _fg.set(nome, r); } return r; }
/* nuvenzinha macia de poeira */
function sopro(c, x, y, r, cor, a) { const k = guardaFixa('sp' + cor, 48, 48, g => { const d = g.createRadialGradient(24, 24, 0, 24, 24, 24); d.addColorStop(0, alfa(cor, .95)); d.addColorStop(.45, alfa(cor, .7)); d.addColorStop(1, alfa(cor, 0)); g.fillStyle = d; g.fillRect(0, 0, 48, 48); }), o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(k, x - r, y - r, r * 2, r * 2); c.globalAlpha = o; }
