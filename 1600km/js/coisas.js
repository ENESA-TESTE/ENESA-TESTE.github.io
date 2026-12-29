'use strict';
/* Objetos do mundo: tijolo, cofre, placas, andaime, chão, iscas */
const LIMA = '#cbff3d'; // cor de quem mente. Nada mais no jogo usa essa cor.
const PLACA = { verde: ['#0f7d54', '#ffffff', '#075539'], azul: ['#2169b8', '#ffffff', '#143f73'], marrom: ['#7d4a29', '#ffffff', '#4f2c16'], amarela: ['#fbc62d', '#1d1a16', '#b9800f'], mentira: ['#141d12', LIMA, '#050a05'] };

const tijolo = (c, x, y, e = 1, a = 0, k = 0) => fig(c, 'tijolo', k, x, y, e, 1, a);
const papel = (c, x, y, a = 0, e = 1) => fig(c, 'papel', 0, x, y, e, 1, a);
/* placa de estrada com poste. ic: nome do desenho */
function placa(c, x, y, tipo, ic, h = 52, txt) {
  const k = guarda('pl' + tipo + ic + txt, 190, 44, g => {
    const [f, l, b] = PLACA[tipo]; g.translate(95, 22); let w = 24, a = 24; if (txt) { g.font = letra(9.5); w = g.measureText(txt).width + (ic ? 33 : 17); a = 20.6; }
    const forma2 = (m, cor) => { if (tipo === 'amarela') { g.save(); g.rotate(PI / 4); ret(g, -11.8 + m, -11.8 + m, 23.6 - m * 2, 23.6 - m * 2, 3.6 - m * .5, cor); g.restore(); } else ret(g, -w / 2 + m, -a / 2 + m, w - m * 2, a - m * 2, 3.6 - m * .5, cor); };
    for (let i = 5; i > 0; i--) { g.save(); g.translate(i * .36, -i * .26); forma2(0, i > 4 ? tinta(b, '#ffffff', .12) : b); g.restore(); } forma2(0, f); g.save(); forma2(0); g.clip(); const d = g.createLinearGradient(-w * .4, -a * .6, w * .3, a * .6); d.addColorStop(0, 'rgba(255,255,255,.34)'); d.addColorStop(.4, 'rgba(255,255,255,.06)'); d.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = d; g.fillRect(-w, -a, w * 2, a * 2); g.restore();
    g.strokeStyle = l; g.lineWidth = 1.15; g.beginPath(); if (tipo === 'amarela') { g.save(); g.rotate(PI / 4); g.roundRect(-10, -10, 20, 20, 2.4); g.restore(); } else g.roundRect(-w / 2 + 1.7, -a / 2 + 1.7, w - 3.4, a - 3.4, 2.2); g.stroke(); if (txt) { if (ic) { g.save(); g.translate(-w / 2 + 14.6, 0); icone(g, ic, l, .74); g.restore(); } escreve(g, txt, ic ? 9 : 0, .6, 9.5, l); } else icone(g, ic, l, tipo === 'amarela' ? .92 : 1);
  }); sombra(c, x - 5, y + .6, 24, .3); cano(c, x, y + .6, x, y - h + 7, 3.4, '#5d6b74', '#a9b7be', '#eef4f5'); bola(c, x, y + .5, 4.4, 1.5, '#8f9aa0'); cola(c, k, x - 95, y - h - 22, 190, 44);
}
const ICONES = {};
function icone(c, n, cor, e = 1) {
  c.save(); c.scale(e, e); c.fillStyle = c.strokeStyle = cor; c.lineWidth = 2.1; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  const s = (...p) => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); };
  switch (n) {
    case 'pula': s(-5, 5, 5, 5); s(0, 1, 0, -7); s(-3.6, -3.6, 0, -7, 3.6, -3.6); c.stroke(); break;
    case 'dupla': s(-3.6, 1.6, 0, -1.8, 3.6, 1.6); s(-3.6, -3.4, 0, -6.8, 3.6, -3.4); s(-5, 6.4, 5, 6.4); c.stroke(); break;
    case 'cofre': c.roundRect(-6.4, -6, 12.8, 11, 1.6); c.stroke(); c.beginPath(); c.arc(0, -.5, 2.7, 0, TAU); s(-4, 5.4, -4, 7.4); s(4, 5.4, 4, 7.4); c.stroke(); break;
    case 'fone': c.lineWidth = 3; c.arc(1.6, -1.6, 7, .72, 2.42); c.stroke(); c.beginPath(); c.lineWidth = 4.4; s(-3.8, 1.7, -4.6, 3); s(6, 2, 7, 3.2); c.stroke(); break;
    case 'papel': c.roundRect(-5, -7, 10, 14, 1.4); s(-2.4, -3, 2.4, -3); s(-2.4, 0, 2.4, 0); s(-2.4, 3, 1, 3); c.lineWidth = 1.5; c.stroke(); break;
    case 'rolo': c.arc(-3.6, 3.4, 3.4, 0, TAU); c.moveTo(6.8, 4.4); c.arc(4.4, 4.4, 2.4, 0, TAU); s(-3.6, 0, -1, -5, 5, -5, 5.4, 1.6); c.lineWidth = 1.7; c.stroke(); break;
    case 'cai': s(0, -7, 0, 0); s(-3, -3, 0, .4, 3, -3); c.roundRect(-5, 3.6, 10, 4, 1); c.lineWidth = 1.9; c.stroke(); break;
    case 'vento': s(-6.4, -3, 2, -3); c.arc(2, -5, 2, PI / 2, -PI, true); s(-6.4, .8, 4.4, .8); c.arc(4.4, 3, 2.2, -PI / 2, PI * .8); s(-6.4, 4.6, -.6, 4.6); c.lineWidth = 1.6; c.stroke(); break;
    case 'serra': s(-7.4, 6, -2.4, -3.4, .6, 1.2, 3, -2.4, 7.4, 6, -7.4, 6); c.moveTo(5.6, -5.4); c.arc(4, -5.4, 1.6, 0, TAU); c.lineWidth = 1.7; c.stroke(); break;
    case 'foto': c.roundRect(-7, -4, 14, 9.6, 1.8); s(-3, -4, -1.8, -6.4, 1.8, -6.4, 3, -4); c.moveTo(2.8, .8); c.arc(0, .8, 2.8, 0, TAU); c.lineWidth = 1.7; c.stroke(); break;
    default: if (ICONES[n]) ICONES[n](c, s); break;
    case 'curva': s(-4, 7, -4, 1); c.quadraticCurveTo(-4, -3, 1, -3); c.lineTo(4, -3); s(1.6, -6, 5, -3, 1.6, 0); c.stroke(); break;
    case 'casa': s(-7, 0, 0, -6.6, 7, 0); s(-4.8, 0, -4.8, 6.4, 4.8, 6.4, 4.8, 0); c.stroke(); break;
    case 'carro': c.roundRect(-7, -1, 14, 5, 1.6); s(-4.6, -1, -3, -5, 3, -5, 4.8, -1); c.lineWidth = 1.7; c.stroke(); c.beginPath(); c.arc(-4, 4.4, 1.7, 0, TAU); c.arc(4, 4.4, 1.7, 0, TAU); c.fill(); break;
    case 'cafe': c.roundRect(-5.6, -3, 9, 8.4, 1.6); c.moveTo(3.4, -1); c.arc(3.8, 1, 2.2, -PI / 2, PI / 2); s(-3, -5.6, -3, -7); s(.4, -5.6, .4, -7); c.lineWidth = 1.7; c.stroke(); break;
    case 'boleto': c.roundRect(-6.6, -4.6, 13.2, 9.2, 1.2); c.lineWidth = 1.6; c.stroke(); for (const [q, w] of [[-4.4, 1], [-2.6, .6], [-1, 1.4], [1.2, .6], [2.6, 1.2], [4.4, .6]]) c.fillRect(q, -2.6, w, 5.2); break;
    case 'pisca': c.lineWidth = 2.6; s(0, -6, 0, 1.4); c.stroke(); c.beginPath(); c.arc(0, 5.4, 1.6, 0, TAU); c.fill(); break;
    case 'folga': c.arc(0, 0, 4, 0, TAU); for (let i = 0; i < 8; i++) { const g = i / 8 * TAU; s(cos(g) * 6, sin(g) * 6, cos(g) * 8, sin(g) * 8); } c.lineWidth = 1.7; c.stroke(); break;
  } c.restore();
}
function cofre(c, x, y, abre, cheio, t) { // abre 0..1
  fig(c, 'cofre', round(lim(abre) * 7), x, y); if (abre > .1) { c.globalCompositeOperation = 'lighter'; brilho(c, x + 2, y - 25, 30, '#ffb45a', abre * .45); c.globalCompositeOperation = 'source-over'; } const v = cheio ? '#63e08a' : '#ff6a45'; bola(c, x + 17.4, y - 45.6, 1.9, 1.9, v); brilho(c, x + 17.4, y - 45.6, 9, v, .75);
}
function telefone(c, x, y, on, t) { fig(c, on ? 'fone_sim' : 'fone_nao', 0, x, y); }
function boleto(c, x, y, pago, n, custo, bate = 0) { // balcão da dívida
  fig(c, 'boleto', 0, x, y); c.save(); c.translate(x, y - 42.4); escreve(c, 'DÍVIDA', 0, -10.4, 8.4, '#1d1a16'); escreve(c, `parte ${n} de 3`, 0, -2.4, 5.8, '#59605f', 'center', 500); c.fillStyle = '#1d1a16'; for (let i = 0, q = -14.6; q < 14; i++) { const w = .6 + 1.5 * fixo(i + n * 7); c.fillRect(q, 10, w, 5.6); q += w + .8; }
  if (!pago) { fig(c, 'tijolo', 0, -6.4, 4.8, .56); escreve(c, String(custo), 6.6, 5, 8.6, '#8f3520'); } else { c.translate(1, 3); c.rotate(-.24); const e = 1 + bate * 1.6; c.scale(e, e); c.globalAlpha = 1 - bate * .7; c.strokeStyle = '#d0301f'; c.lineWidth = 2; c.beginPath(); c.roundRect(-16.6, -7, 33.2, 14, 2.4); c.stroke(); escreve(c, 'PAGO', 0, .5, 11, '#d0301f'); } c.restore();
}
function ferro(c, x, y, r, a, dano = 0) { // bola de ferro da dívida
  sombra(c, x, y + r, r * 2.6, .4); fig(c, 'ferro', 0, x, y, r / 12.4); c.save(); c.translate(x, y); c.rotate(a); escreve(c, 'R$', 0, .4, r * .92, '#f3efe2'); if (dano) { c.strokeStyle = '#ffd58a'; c.lineWidth = .9; c.beginPath(); for (let i = 0; i < 5; i++) { const g = i * 1.3, k = r * dano; c.moveTo(0, 0); c.lineTo(cos(g) * k * .5, sin(g + .3) * k * .5); c.lineTo(cos(g) * k, sin(g) * k); } c.stroke(); } c.restore();
}
function corrente(c, x0, y0, x1, y1, folga, piso) {
  const mx = (x0 + x1) / 2, my = min(piso + folga * .4, (y0 + y1) / 2 + folga), l = hypot(x1 - x0, y1 - y0) + folga * .8, n = max(3, round(l / 4.3)); let a = [x0, y0];
  for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u, p = [v * v * x0 + 2 * v * u * mx + u * u * x1, min(piso - .6, v * v * y0 + 2 * v * u * my + u * u * y1)]; fig(c, 'elo', i % 2, (a[0] + p[0]) / 2, (a[1] + p[1]) / 2, 1, 1, atan2(p[1] - a[1], p[0] - a[0])); a = p; }
}

const rotulo = (c, x, y, txt) => cola(c, guarda('is' + txt, 120, 16, g => { g.font = letra(9); const w = g.measureText(txt).width + 14; ret(g, 60 - w / 2, 0, w, 15, 7.5, 'rgba(9,18,12,.86)'); g.strokeStyle = 'rgba(203,255,61,.5)'; g.lineWidth = .8; g.beginPath(); g.roundRect(60.5 - w / 2, .5, w - 1, 14, 7); g.stroke(); escreve(g, txt, 60, 7.9, 9, LIMA); }), x - 60, y - 8, 120, 16); // plaquinha com a fala dela
/* isca: brilha bonito e tem linha e anzol */
function isca(c, x, y, t, txt, topo, viva = 1) {
  c.save(); c.globalAlpha = viva; c.strokeStyle = 'rgba(214,255,110,.5)'; c.lineWidth = .8; c.beginPath(); c.moveTo(x, y - 12); c.quadraticCurveTo(x + sin(t) * 5, (y + topo) / 2, x + sin(t * .6) * 9, topo); c.stroke(); c.globalCompositeOperation = 'lighter'; brilho(c, x, y, 44, LIMA, .42 + .14 * sin(t * 5)); c.globalCompositeOperation = 'source-over'; fig(c, 'isca', t * 5, x, y, 1, 1, sin(t * 2.1) * .12); c.restore();
  if (txt) { const o = c.globalAlpha; c.globalAlpha = o * viva; rotulo(c, x, y - 28, txt); c.globalAlpha = o; }
}
/* a Só Mais Uma: peixe do fundo com luz na ponta da vara. Olha para a direita. */
function bicho(c, x, y, e, t, o = {}) {
  const b = o.boca ?? .5, n = o.mini ? 'bichinho' : o.fecha ? 'bicho_0' : b < .3 ? 'bicho_0' : b < .68 ? 'bicho_1' : 'bicho_2', k = floor(resto(t * .62, 1) * 8), g = sin(t * 1.7) * .03; c.save(); c.translate(x, y); c.rotate(g); if (o.sombra) figT(c, n, k, 0, 0, o.cor || '#062430', o.sombra, e, 1, .5); else fig(c, n, k, 0, 0, e);
  const luz = o.luz ?? 1, w = k / 8 * TAU; if (luz) { c.globalCompositeOperation = 'lighter'; brilho(c, (88 + 4 * sin(w)) * e, -(48 + 4 * cos(w)) * e, 62 * e, LIMA, .8 * luz); c.globalCompositeOperation = 'source-over'; } c.restore();
}

/* chão e construções */
const Piso = {
  canteiro(c, b, m) { terreno(c, 'canteiro', b, m); }, laje(c, b, m) { terreno(c, 'laje', b, m); }, pedra(c, b, m) { if (b.b - b.yl < 60 && b.w < 100) fig(c, 'ilha', 0, b.x + b.w / 2, b.yl, b.w / 88); else terreno(c, 'pedra', b, m); },
  container(c, b) { const j = [].concat(b.jan ?? []), n = `ct_${b.w}_${b.b - b.yl}_${b.cor || 0}_${j[0] ?? -1}_${j[1] ?? -1}_${b.porta ?? -1}_${b.noite ? (b.luz === 0 ? 0 : 1) : 2}`; fig(c, n, 0, b.x, b.b); },
  bloco(c, b) { fig(c, 'bloco', 0, b.x, b.b); },
  tabua(c, b) { // andaime: piso de madeira, tubos até embaixo
    const { x, w, yl } = b, base = b.pe, A = ['#a8690f', '#f3ae2c', '#ffe59a'], L = (...p) => cano(c, ...p, ...A);
    if (base != null) { for (const [q, d] of [[x + 9, -2.4], [x + w - 1, -2.4]]) cano(c, q, yl + 3, q, base + d, 2.2, '#8a560c', '#c98a1e', '#e8b04a'); for (let y = yl + 9; y < base - 20; y += 46) { const y1 = min(base - 2, y + 40); L(x + 4, y, x + w - 6, y1, 1.7); L(x + 4, y1, x + w - 6, y, 1.7); L(x + 4, y1, x + w - 6, y1, 2); } for (const q of [x + 4, x + w - 6]) { L(q, yl + 4, q, base + 1.4, 3); ret(c, q - 4, base + .2, 8, 2.4, .8, '#7f8b92'); for (let y = yl + 9; y < base - 20; y += 46) ret(c, q - 2.4, y - 2, 4.8, 4.4, 1, '#8f9aa0'); } }
    if (b.guarda) { for (const q of [x + 4, x + w - 5]) L(q, yl + 1, q, yl - 27, 2.4); L(x + 4, yl - 25.6, x + w - 5, yl - 25.6, 2.2); L(x + 4, yl - 13.6, x + w - 5, yl - 13.6, 2); }
    trecho(c, 'tabua', -4, w - 14, x - 4, yl); trecho(c, 'tabua', 226, 244, x + w - 14, yl);
  },
  toco(c, b) { c.save(); c.translate(b.x, b.yl); c.scale(b.w / 78, 1); fig(c, 'tora', 0, 0, 0); c.restore(); },
  nada() { },
  areia(c, b, m) { terreno(c, 'areia', b, m); }, lua(c, b, m) { terreno(c, 'lua', b, m); }, grama(c, b, m) { terreno(c, 'grama', b, m); },
};
