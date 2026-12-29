'use strict';
/* Cenários de fundo em camadas 3D. Cada camada é uma faixa que se repete e anda mais devagar quanto mais longe está. */
function trelica(c, x0, y0, x1, y1, w, n) { // viga de treliça
  const dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy), nx = -dy / l * w / 2, ny = dx / l * w / 2; c.beginPath(); c.moveTo(x0 + nx, y0 + ny); c.lineTo(x1 + nx, y1 + ny); c.moveTo(x0 - nx, y0 - ny); c.lineTo(x1 - nx, y1 - ny);
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, s = i % 2 ? 1 : -1; c.moveTo(x0 + dx * a + nx * s, y0 + dy * a + ny * s); c.lineTo(x0 + dx * b - nx * s, y0 + dy * b - ny * s); } c.stroke();
}
function fumaca(c, x, y, r, cor, t = 0, a = .8) { for (let i = 0; i < 8; i++) { const u = resto(t * .16 + i / 8, 1); sopro(c, x + r * u * 6 + sin(t * .8 + i * 2) * r * .4 * u, y - r * u * 5, r * (.6 + u * 1.9), cor, a * (1 - u) * min(1, u * 5)); } }
const Fundo = {
  /* desl: quanto a faixa já andou; y: onde fica a base dela na tela */
  faixa(c, n, desl, y, e = 1, baixo = 1) { const F = FAIXA[n], im = Arte.im[n] && Arte.im[n][0]; if (!im) return; const W = F[0] * e, H = F[1] * e, px = v => round(v * S) / S; y = px(y); for (let x = -resto(desl, W); x < VW; x += W) { const a = px(x), b = px(x + W); c.drawImage(im, a, y - H, b - a, H); } if (baixo && y < VH) { c.fillStyle = F[2]; c.fillRect(0, y - .6, VW, VH - y + 1); } },
  nuvens(c, cam, y, t, a = 1, e = 1) { for (let i = 0; i < 6; i++) { const z = .5 + .5 * fixo(i + 3), W = VW + 460, x = resto(i * 331 + fixo(i) * 200 - cam.x * .035 * z + t * (1.2 + 2 * z), W) - 230; c.globalAlpha = a * (.62 + .38 * z); fig(c, 'nuvem' + i % 4, 0, x, y - 36 * z + 46 * fixo(i * 7), (.5 + .75 * z) * e); } c.globalAlpha = 1; },
  sol(c, x, y, r, a, b) { c.globalCompositeOperation = 'lighter'; brilho(c, x, y, r * 9, a, .55); brilho(c, x, y, r * 3.6, b, .8); c.globalCompositeOperation = 'source-over'; bola(c, x, y, r, r, '#fffbe8'); },
  raios(c, x, y, t, a) { // desenhados bem pequenos e esticados: ficam macios
    if (semMov()) return; const k = Fundo._r || (Fundo._r = document.createElement('canvas')), e = .16, w = ceil(VW * e), h = ceil(VH * e); if (k.width !== w || k.height !== h) { k.width = w; k.height = h; } const g = k.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(e, 0, 0, e, 0, 0); g.translate(x, y); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const q = 1.5 + i * .24 + sin(t * .11 + i * 1.7) * .06, l = VH * 1.5, u = .03 + .05 * fixo(i), d = g.createRadialGradient(0, 0, 20, 0, 0, l), z = a * (.5 + .5 * sin(t * .33 + i * 2)); d.addColorStop(0, `rgba(255,230,170,${.15 * z})`); d.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = d; for (const b of [1, .55]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(q - u * b) * l, sin(q - u * b) * l); g.lineTo(cos(q + u * b) * l, sin(q + u * b) * l); g.fill(); } }
    c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true; c.drawImage(k, 0, 0, VW, VH); c.globalCompositeOperation = 'source-over';
  },

  /* 1: canteiro, sol nascendo */
  canteiro(c, cam, y0, t) {
    c.fillStyle = cai(c, 0, 0, 0, y0 + 20, '#5fb4d2', [.4, '#a8d8dc'], [.7, '#fbe3b2'], [.9, '#fcc283'], '#f9a968'); c.fillRect(0, 0, VW, VH); const sx = VW * .74 - cam.x * .012, sy = y0 - 104 + cam.vy * .03; Fundo.sol(c, sx, sy, 17, '#ffcf7a', '#fff0c0'); Fundo.nuvens(c, cam, y0 - 150 + cam.vy * .04, t);
    Fundo.faixa(c, 'bg_colinas', cam.x * .08, y0 - 8 + cam.vy * .06, .9); Fundo.faixa(c, 'bg_usina', cam.x * .17, y0 + 6 + cam.vy * .12, .84); if (t) { const x = resto(-cam.x * .17 + 306 * .84, 1200 * .84); for (const q of [x, x - 1008]) if (q > -90 && q < VW + 40) fumaca(c, q + 2, y0 + 6 + cam.vy * .12 - 224 * .84, 9, '#fff3e2', t, .75); }
    Fundo.raios(c, sx, sy, t, 1); Fundo.faixa(c, 'bg_euca', cam.x * .36, y0 + 26 + cam.vy * .26, .92);
  },
  /* 2: a noite que vira mar */
  noite(c, cam, y0, t, p = {}) {
    c.fillStyle = cai(c, 0, 0, 0, y0 + 40, '#071a33', [.45, '#0f3350'], [.8, '#1c5a70'], '#2b7d80'); c.fillRect(0, 0, VW, VH); for (let i = 0; i < 70; i++) { const x = resto(fixo(i) * 900 - cam.x * .015, VW + 10) - 5, y = fixo(i + 80) * (y0 - 60); c.globalAlpha = .3 + .6 * abs(sin(t * .7 + i * 1.7)); c.fillStyle = i % 5 ? '#e6f6ff' : '#ffe9b8'; const s = .7 + fixo(i * 3) * 1.1; c.fillRect(x, y, s, s); } c.globalAlpha = 1;
    const lx = VW * .78 - cam.x * .01, ly = 56 + (EMPE ? 70 : 0); c.globalCompositeOperation = 'lighter'; brilho(c, lx, ly, 150, '#7fc4e8', .4); c.globalCompositeOperation = 'source-over'; bola(c, lx, ly, 19, 19, '#f4f3e2'); c.globalAlpha = .35; bola(c, lx - 5, ly - 4, 4, 4, '#c3c9bd'); bola(c, lx + 6, ly + 6, 3, 3, '#c3c9bd'); bola(c, lx + 3, ly - 9, 2, 2, '#c3c9bd'); c.globalAlpha = 1;
    c.globalAlpha = .5; Fundo.nuvens(c, cam, y0 - 150, t, .16); Fundo.faixa(c, 'bg_usina_n', cam.x * .17, y0 + 8 + cam.vy * .12, .84); if (p.bicho) p.bicho(c, t);
    for (let k = 0; k < 2; k++) { // eucaliptos que balançam como algas
      const f = k ? .46 : .3, cor = k ? '#0a2b40' : '#13415c', n = k ? 92 : 62, h = k ? 176 : 124, yb = y0 + (k ? 40 : 26) + cam.vy * f, o = cam.x * f, i0 = floor(o / n) - 1, i1 = ceil((o + VW) / n) + 1; if (!k) Fundo.nevoa(c, cam, yb - 50, t * .6, .24, .1);
      for (let i = i0; i <= i1; i++) { const s = fixo(i + k * 40), x = i * n + s * n * .7 - o, H = h * (.66 + .56 * fixo(i * 3 + k)), b = sin(t * .7 + i * 1.3) * (.045 + k * .015); c.save(); c.translate(x, yb + 4); c.transform(1, 0, b, 1, 0, 0); figT(c, s > .5 ? 'euca_a' : 'euca_b', 0, 0, 0, cor, k ? .9 : .84, H / 170, s > .25 && s < .75 ? 1 : -1, .6); c.restore(); }
      c.fillStyle = cai(c, 0, yb - 2, 0, VH, cor, '#041622'); c.fillRect(0, yb - 1, VW, VH - yb + 2);
    }
    for (let i = 0; i < 34; i++) { const z = .25 + .75 * fixo(i), x = resto(fixo(i + 9) * VW * 1.4 - cam.x * z * .8 + sin(t * .5 + i) * 9, VW + 20) - 10, y = resto(fixo(i + 31) * VH - t * 6 * z - cam.vy * z, VH); c.globalAlpha = .12 + .3 * z * (.5 + .5 * sin(t * 1.4 + i * 2)); c.fillStyle = '#d6fbff'; c.beginPath(); c.arc(x, y, .5 + z, 0, TAU); c.fill(); } c.globalAlpha = 1;
  },
  /* serra capixaba de manhã */
  serra(c, cam, y0, t) {
    c.fillStyle = cai(c, 0, 0, 0, VH, '#6fc0e2', [.42, '#bfe6ee'], [.75, '#fbf1d2'], '#fde6b8'); c.fillRect(0, 0, VW, VH); const sx = VW * .8 - cam.x * .01, sy = 74 + (EMPE ? 90 : 0); Fundo.sol(c, sx, sy, 16, '#ffe2a0', '#fff8dc'); const b = y0 + cam.vy * .05; Fundo.nuvens(c, cam, b - 128, t);
    Fundo.faixa(c, 'bg_montes', cam.x * .05, b - 30, 1.25); Fundo.faixa(c, 'bg_pedrazul', cam.x * .1, b + 14, .92); Fundo.nevoa(c, cam, y0 + 6 + cam.vy * .1, t, .12, .7); Fundo.raios(c, sx, sy, t, .8); Fundo.faixa(c, 'bg_mata', cam.x * .34, y0 + 64 + cam.vy * .3, .95); Fundo.nevoa(c, cam, y0 + 62 + cam.vy * .36, t + 90, .42, .5);
  },
  nevoa(c, cam, y, t, f, a) { const k = guardaFixa('nevoa', 900, 90, g => { const r = sorte(3); for (let i = 0; i < 46; i++) { const x = r() * 900, w = 60 + r() * 120, h = 8 + r() * 18, yy = 46 + (r() - .5) * 34; for (const X of [x - 900, x, x + 900]) { const d = g.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, 'rgba(255,253,244,.3)'); d.addColorStop(1, 'rgba(255,253,244,0)'); g.save(); g.translate(X, yy); g.scale(w, h); g.fillStyle = d; g.fillRect(-1, -1, 2, 2); g.restore(); } } }), o = c.globalAlpha; c.globalAlpha = o * a; for (let x = -resto(cam.x * f + t * 5, 900); x < VW; x += 900) c.drawImage(k, x, y - 60, 900.5, 90); c.globalAlpha = o; },
};
