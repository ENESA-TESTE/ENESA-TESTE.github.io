'use strict';
/* 1.600 km: contas, entrada, memória e ajudantes de desenho */
const TAU = Math.PI * 2, { abs, min, max, sin, cos, hypot, sqrt, floor, ceil, round, PI, atan2, sign } = Math;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => lim((v - a) / (b - a));
const suave = t => t * t * (3 - 2 * t);
const faixa = (a, b, v) => suave(inv(a, b, v));
const sai3 = t => 1 - (1 - t) ** 3;
const mola = t => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
const chega = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt));
const anda = (a, b, d) => a < b ? min(b, a + d) : max(b, a - d);
const resto = (a, n) => ((a % n) + n) % n;

if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r = 0) { // iPhone com iOS antigo não tem
  let [a, b, c, d] = Array.isArray(r) ? [r[0] || 0, r[1] ?? r[0] ?? 0, r[2] ?? r[0] ?? 0, r[3] ?? r[1] ?? r[0] ?? 0] : [r, r, r, r]; const m = min(abs(w), abs(h)) / 2; a = min(a, m); b = min(b, m); c = min(c, m); d = min(d, m); this.moveTo(x + a, y); this.arcTo(x + w, y, x + w, y + h, b); this.arcTo(x + w, y + h, x, y + h, c); this.arcTo(x, y + h, x, y, d); this.arcTo(x, y, x + w, y, a); this.closePath();
};
function sorte(semente) { // números fixos por semente, só para cenário
  let s = semente >>> 0;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const fixo = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
const onda1 = (x, s = 0) => { const i = floor(x), f = suave(x - i); return mix(fixo(i + s * 57), fixo(i + 1 + s * 57), f) * 2 - 1; };

/* cores */
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const _mc = new Map();
function tinta(a, b, t) {
  t = round(lim(t) * 40) / 40; const k = a + b + t; let r = _mc.get(k);
  if (!r) { const p = hex(a), q = hex(b); r = '#' + [0, 1, 2].map(i => round(mix(p[i], q[i], t)).toString(16).padStart(2, '0')).join(''); if (_mc.size > 4000) _mc.clear(); _mc.set(k, r); }
  return r;
}
const alfa = (h, a) => { const p = hex(h); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };

/* tela */
const tela = $('#tela'), X = tela.getContext('2d', { alpha: false });
let VW = 640, VH = 360, S = 2, EMPE = false, QUALI = 1.9e6, GER = 0, ALT = 336; // GER muda quando os desenhos guardados precisam ser refeitos
function mede() {
  const w = max(200, innerWidth), h = max(200, innerHeight), dpr = min(devicePixelRatio || 1, 3); EMPE = h > w * 1.05;
  if (EMPE) { VW = 400; VH = VW * h / w; } // em pé: a largura manda. deitado: a altura manda (ALT muda de fase para fase)
  else { const m = ALT * (h >= 580 ? 1.72 : 1.55); VH = ALT; VW = VH * w / h; if (VW < m) { VW = m; VH = VW * h / w; } /* tablet: tela quase quadrada mostra um pouco mais do mundo */ if (VW > ALT * 2.4) { VW = ALT * 2.4; VH = VW * h / w; } }
  let e = w * dpr / VW; const px = VW * VH * e * e; if (px > QUALI) e *= sqrt(QUALI / px); const L = round(VW * e), A = round(VH * e);
  if (tela.width !== L || tela.height !== A) { tela.width = L; tela.height = A; } if (abs(S - e) > 1e-6) { S = e; GER++; }
  document.documentElement.classList.toggle('empe', EMPE);
}
function folha(w, h, faz, esc = S) { // desenho guardado em memória
  const k = document.createElement('canvas'); k.width = max(1, ceil(w * esc)); k.height = max(1, ceil(h * esc));
  const c = k.getContext('2d'); c.scale(esc, esc); faz(c); k.w = w; k.h = h; return k;
}
const _fg = new Map();
function guarda(nome, w, h, faz) { // guarda por nome e refaz se a tela mudar
  let r = _fg.get(nome); if (!r || r.ger !== GER) { r = folha(w, h, faz); r.ger = GER; _fg.set(nome, r); } return r;
}
const cola = (c, k, x, y, w = k.w, h = k.h) => c.drawImage(k, x, y, w, h);
function brilho(c, x, y, r, cor, a = 1) {
  const k = 'b' + cor; let g = _fg.get(k);
  if (!g) { g = document.createElement('canvas'); g.width = g.height = 128; const q = g.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, alfa(cor, 1)); d.addColorStop(.25, alfa(cor, .55)); d.addColorStop(.6, alfa(cor, .14)); d.addColorStop(1, alfa(cor, 0)); q.fillStyle = d; q.fillRect(0, 0, 128, 128); g.ger = -1; _fg.set(k, g); }
  const o = c.globalAlpha; c.globalAlpha = o * lim(a); c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = o;
}
function cai(c, x0, y0, x1, y1, ...p) { const g = c.createLinearGradient(x0, y0, x1, y1); p.forEach((q, i) => Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(i / (p.length - 1), q)); return g; }
function ret(c, x, y, w, h, r, f) { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } }
function bola(c, x, y, rx, ry, f, a = 0) { c.beginPath(); c.ellipse(x, y, max(0, rx), max(0, ry), a, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } }
function risca(c, cor, l, ...p) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
function forma(c, f, ...p) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = f; c.fill(); }
const letra = (t, p = 800) => `${p} ${t}px "Fira Placa","Fira Sans",Roboto,sans-serif`;
function escreve(c, s, x, y, t, cor, al = 'center', p = 800) { c.font = letra(t, p); c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = cor; c.fillText(s, x, y); }

/* memória do jogo */
const CHAVE = 'km1600', PADRAO = { v: 2, cap: 1, pode: 1, cofre: {}, folhas: [], flores: 0, som: 1, voz: 1, vib: 1, fim: 0, metas: {} };
let D = { ...PADRAO };
function le() { try { const s = localStorage.getItem(CHAVE); if (s) D = novo({ ...PADRAO, v: 1, ...JSON.parse(s) }); if (D.cap === 8) D.cap = 1; } catch (e) { } }
function novo(d) { // progresso guardado antes de existir a fase do drone
  if (d.v < 2) { const c = d.cofre || {}; d.cofre = {}; for (const k in c) d.cofre[+k > 2 ? +k + 1 : k] = c[k]; if (d.cap > 2) d.cap++; if (d.pode > 2) d.pode++; d.v = 2; } return d;
}
function salva() { try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) { } }
const noCofre = () => Object.values(D.cofre).reduce((a, b) => a + b, 0);
const treme = p => { if (D.vib) try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
const semMov = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };

/* teclado e toque caem no mesmo lugar */
const E = { x: 0, y: 0, pulo: false, acao: false, pPulo: 0, pAcao: 0, pTroca: 0, toque: false, robo: null };
const _t = {}, T = { x: 0, y: 0 };
const MAPA = { ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo', Space: 'pulo', KeyZ: 'pulo', KeyE: 'acao', KeyX: 'acao', ShiftLeft: 'acao', ShiftRight: 'acao', KeyQ: 'troca', KeyC: 'troca', Tab: 'troca' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const m = MAPA[e.code]; if (!m || !Jogo.emJogo()) return;
  e.preventDefault(); if (e.repeat) return;
  if (E.toque) { E.toque = false; document.documentElement.classList.remove('dedo'); }
  _t[m] = true; if (m === 'pulo' || m === 'cima') E.pPulo = .13; if (m === 'acao') E.pAcao = .13; if (m === 'troca') E.pTroca = .13; junta();
});
addEventListener('keyup', e => { const m = MAPA[e.code]; if (m) { _t[m] = false; junta(); } });
addEventListener('blur', () => solta());
function junta() {
  E.x = lim((_t.dir ? 1 : 0) - (_t.esq ? 1 : 0) + T.x, -1, 1); E.y = lim((_t.baixo ? 1 : 0) - (_t.cima ? 1 : 0) + T.y, -1, 1);
  E.pulo = !!(_t.pulo || _t.cima || _t.bpulo); E.acao = !!(_t.acao || _t.bacao);
}
function solta() { for (const k in _t) _t[k] = false; T.x = T.y = 0; E.pPulo = E.pAcao = E.pTroca = 0; junta(); }
function ligaToque() {
  const pad = $('#pad'), bola = $('#pad i'); let id = null, cx = 0, cy = 0;
  const move = e => {
    const dx = e.clientX - cx, dy = e.clientY - cy, livre = pad.classList.contains('livre'), R = pad.R || 46;
    if (livre) { const d = hypot(dx, dy), k = d < 9 ? 0 : min(1, d / R); T.x = d ? dx / d * k : 0; T.y = d ? dy / d * k : 0; }
    else { T.x = abs(dx) < 7 ? 0 : sign(dx); T.y = 0; }
    const d = max(1, hypot(dx, dy) / R); bola.style.transform = `translate(${dx / d}px,${livre ? dy / d : 0}px)`;
    pad.classList.toggle('e', T.x < -.3); pad.classList.toggle('d', T.x > .3); junta();
  };
  pad.addEventListener('pointerdown', e => {
    if (id !== null) return; e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch (x) { }
    const r = $('#roda').getBoundingClientRect(); pad.R = max(46, r.width * .32); cx = r.left + r.width / 2; cy = r.top + r.height / 2;
    if (hypot(e.clientX - cx, e.clientY - cy) > r.width * .75) { cx = lim(e.clientX, r.width / 2, innerWidth); cy = e.clientY; const p = pad.getBoundingClientRect(); $('#roda').style.left = cx - p.left - r.width / 2 + 'px'; $('#roda').style.top = cy - p.top - r.height / 2 + 'px'; $('#roda').style.bottom = 'auto'; }
    move(e);
  });
  pad.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); });
  const fim = e => { if (e.pointerId !== id) return; id = null; T.x = T.y = 0; bola.style.transform = ''; pad.classList.remove('e', 'd'); const q = $('#roda').style; q.left = q.top = q.bottom = ''; junta(); };
  pad.addEventListener('pointerup', fim); pad.addEventListener('pointercancel', fim);
  $('#btroca').addEventListener('pointerdown', e => { e.preventDefault(); E.pTroca = .13; });
  for (const [s, k, p] of [['#bpulo', 'bpulo', 'pPulo'], ['#bacao', 'bacao', 'pAcao']]) {
    const b = $(s);
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } _t[k] = true; E[p] = .13; b.classList.add('on'); junta(); });
    for (const f of ['pointerup', 'pointercancel']) b.addEventListener(f, () => { _t[k] = false; b.classList.remove('on'); junta(); });
  }
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !E.toque) { E.toque = true; document.documentElement.classList.add('dedo'); } }, true);
  if (matchMedia('(pointer:coarse)').matches) { E.toque = true; document.documentElement.classList.add('dedo'); }
  addEventListener('contextmenu', e => { if (Jogo.emJogo()) e.preventDefault(); });
  // no iPhone: sem zoom de dois dedos, sem lupa e sem a página escorregar enquanto joga
  for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false }); for (const q of ['#tela', '#toque', '#hud']) for (const n of ['touchstart', 'touchmove']) $(q).addEventListener(n, e => { if (e.cancelable && !e.target.closest('#pausa')) e.preventDefault(); }, { passive: false });
}
