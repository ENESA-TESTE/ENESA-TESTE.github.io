'use strict';
/* As pessoas. Cada uma é um conjunto de quadros 3D; aqui só se escolhe o quadro certo. */
const EDSON = 'ed1', ALICIA = 'al', MAE = 'mae', FAMILIA = ['fam0', 'fam1', 'fam2', 'fam3', 'fam4', 'fam5'];
/* a: movimento, u: ponto do ciclo (0 a 1), laco: repete */
const LACO = { corre: 1, anda: 1, parado: 1, liga: 1, acena: 1, obra: 1, flor: 1, entrega: 1, capacete: 1, controle: 1, abraco: 1, lado: 1, olha: 1, plana: 1, grava: 1, sombrinha: 1, semeia: 0, conect: 0, empurra: 1, pinta: 1, puxa: 1, pipoca: 1, acai: 1, dorme: 1 };
const SUAVE = { respira: 1, senta: 1 }; // passam de um quadro ao outro sem pulo
function quadroDe(n, u, laco) { const L = FIG[n].q.length; return laco ? floor(resto(u, 1) * L) % L : lim(round(u * (L - 1)), 0, L - 1); }
function pessoa(c, p, a, u, o = {}) {
  let n = p + '_' + a; if (!FIG[n]) n = FIG[n = p + '_parado'] ? n : p; if (!FIG[n]) return; const laco = LACO[a] ?? FIG[n].q.length > 8, L = FIG[n].q.length, f = (o.f || 1), ex = (o.sx || 1), ey = (o.sy || 1); c.save(); c.translate(o.x || 0, o.y || 0); if (o.gira) { c.translate(0, -26); c.rotate(o.gira * f); c.translate(0, 26); } if (ex !== 1 || ey !== 1) c.scale(ex, ey);
  if (a === 'parado' && o.pisca && FIG[p + '_pisca']) fig(c, p + '_pisca', resto(u, 1) < .5 ? 0 : 1, 0, 0, 1, f);
  else if (laco && (a === 'parado' || a === 'liga' || L <= 12)) { const q = resto(u, 1) * L, i = floor(q), k = q - i; fig(c, n, i, 0, 0, 1, f); if (k > .04) { const g = c.globalAlpha; c.globalAlpha = g * k; fig(c, n, i + 1, 0, 0, 1, f); c.globalAlpha = g; } }
  else if (SUAVE[a]) { const q = lim(u) * (L - 1), i = floor(q), k = q - i; fig(c, n, i, 0, 0, 1, f); if (k > .04) { const g = c.globalAlpha; c.globalAlpha = g * k; fig(c, n, i + 1, 0, 0, 1, f); c.globalAlpha = g; } }
  else fig(c, n, quadroDe(n, u, laco), 0, 0, 1, f); c.restore();
}
