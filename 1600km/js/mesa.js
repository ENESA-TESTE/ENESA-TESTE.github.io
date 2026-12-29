'use strict';
/* Cenas de dedo na tela: pizza, celulares, tinta, guindaste, mudança e a casa. O toque vale direto no desenho (o mouse também) */
const Dedo = {
  fila: [], id: null, on: 0, x: 0, y: 0, x0: 0, y0: 0,
  pos(e) { return [e.clientX / max(1, innerWidth) * VW, e.clientY / max(1, innerHeight) * VH]; },
  liga() {
    addEventListener('pointerdown', e => { if (Dedo.id !== null || !Jogo.cena || !Jogo.cena.dedo || !Jogo.emJogo() || e.target !== tela) return; Dedo.id = e.pointerId; const [x, y] = Dedo.pos(e); Dedo.fila.push(['d', x, y]); });
    addEventListener('pointermove', e => { if (e.pointerId !== Dedo.id) return; const [x, y] = Dedo.pos(e); const u = Dedo.fila[Dedo.fila.length - 1]; if (u && u[0] === 'm' && Dedo.fila.length > 24) { u[1] = x; u[2] = y; } else Dedo.fila.push(['m', x, y]); });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId !== Dedo.id) return; Dedo.id = null; const [x, y] = Dedo.pos(e); Dedo.fila.push(['u', x, y]); }); addEventListener('blur', () => Dedo.zera());
  },
  zera() { if (Dedo.on) Dedo.fila.push(['u', Dedo.x, Dedo.y]); Dedo.id = null; },
};
Dedo.liga();
/* quebra o texto em linhas que cabem em w */
function linhasDe(c, s, w) { const r = ['']; for (const p of s.split(' ')) { const n = (r[r.length - 1] + ' ' + p).trim(); if (r[r.length - 1] && c.measureText(n).width > w) r.push(p); else r[r.length - 1] = n; } return r; }
/* balão com texto comprido. (x, y): ponta do balão */
function balaoTxt(c, x, y, txt, k, f = 1, larg = 190, tam = 13, nome) {
  if (k <= .02) return; const e = mola(lim(k)); c.save(); c.font = letra(tam); const L = linhasDe(c, txt, larg), w = max(40, ...L.map(l => c.measureText(l).width)) + 22, h = L.length * tam * 1.24 + (nome ? 25 : 14); let X = lim(x, w / 2 + 6, VW - w / 2 - 6); if (!EMPE && y - h - 9 < 46 && abs(X - VW / 2) < w / 2 + 70) X = X < VW / 2 ? max(w / 2 + 6, VW / 2 - 70 - w / 2) : min(VW - w / 2 - 6, VW / 2 + 70 + w / 2); /* não entra embaixo da placa */ c.translate(x, y); c.scale(e, e); const dx = X - x; c.fillStyle = 'rgba(40,16,10,.2)'; c.beginPath(); c.roundRect(dx - w / 2 + 1, -h - 7, w, h, 12); c.fill(); c.fillStyle = '#fffdf6'; c.beginPath(); c.roundRect(dx - w / 2, -h - 9, w, h, 12); c.fill(); c.beginPath(); c.moveTo(-8, -11); c.lineTo(-3 * f, 1); c.lineTo(8, -11); c.fill(); if (nome) escreve(c, nome, dx, -h + 2.4, 10.4, '#b34d28'); L.forEach((l, i) => escreve(c, l, dx, -h - 9 + (nome ? 18 : 7.6) + tam * .62 + i * tam * 1.24, tam, '#2a1a14')); c.restore();
}
/* faixa de instrução */
function fita(c, x, y, txt, k = 1, cor = '#0b6b49', tam = 13) { if (k <= .02) return; c.save(); c.globalAlpha = lim(k * 1.4); c.translate(x, y + 6 * (1 - lim(k))); c.font = letra(tam); let L = linhasDe(c, txt, VW - 40); const w = max(...L.map(l => c.measureText(l).width)) + 30, h = L.length * tam * 1.22 + 11; c.fillStyle = 'rgba(30,14,8,.28)'; c.beginPath(); c.roundRect(-w / 2, -h / 2 + 2, w, h, 7); c.fill(); ret(c, -w / 2, -h / 2, w, h, 7, cor); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.4; c.beginPath(); c.roundRect(-w / 2 + 2.6, -h / 2 + 2.6, w - 5.2, h - 5.2, 5); c.stroke(); L.forEach((l, i) => escreve(c, l, 0, -h / 2 + 5.5 + tam * .64 + i * tam * 1.22, tam, '#fff')); c.restore(); }
/* mostra o gesto: um dedo de luz que passa pelo caminho */
function gesto(c, x, y, k = 1, ap = 0) { c.save(); c.globalAlpha = .9 * k; const r = 11 - 2 * ap; c.fillStyle = 'rgba(30,14,8,.25)'; c.beginPath(); c.arc(x, y + 2, r + 1, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, r + 4 + 5 * ap, 0, TAU); c.globalAlpha = (.75 - .5 * ap) * k; c.stroke(); c.globalAlpha = .9 * k; bola(c, x, y, r, r, 'rgba(255,253,246,.92)'); bola(c, x, y, r * .55, r * .55, '#f6bf26'); c.restore(); }
/* figura vista de cima, centrada em (x, y) */
function cima(c, n, k, x, y, e = 1, g = 0, ex = 1, ey = 1) { const F = FIG[n]; if (!F) return; const q = F.q[((k | 0) % F.q.length + F.q.length) % F.q.length], im = Arte.im[F.p]; if (!im) return; const w = q[3] / F.e, h = q[4] / F.e; c.save(); c.translate(x, y); if (g) c.rotate(g); c.scale(e * ex, e * ey); c.drawImage(im[q[0]], q[1], q[2], q[3], q[4], -w / 2, -h / 2, w, h); c.restore(); }
class Quadro {
  constructor(cap) { Object.assign(this, { cap, nome: 'quadro', t: 0, agenda: [], pt: [], mao: 0, conects: 0, totLuz: 0, totCon: 0, trava: 0, quedas: 0, danos: 0, treme: 0, pisca: 0, corPisca: '#fff', escuro: 0, jun: null, conversa: null, bal: [null, null], x: [-70, 70], poses: [null, null], aba: 0, dedo: 1 }); Dedo.fila.length = 0; Dedo.on = 0; Dedo.id = null; E.pAcao = 0; if (this.monta) this.monta(); }
  depois(s, f) { this.agenda.push([this.t + s, f]); }
  aviso(m, tipo = 'verde') { Aviso(m, tipo, 2.6 + m.length * .042); }
  faisca(...a) { Fase.prototype.faisca.apply(this, a); } poeira(...a) { Fase.prototype.poeira.apply(this, a); }
  /* luzes ganhas: voam de onde nasceram até o placar */
  ganha(n, x, y) { for (let i = 0; i < n; i++) { const a = i * 2.4, r = 10 + 5 * sqrt(i) * 1.6; this.pt.push({ lamp: 1, x, y, x0: x + cos(a) * r, y0: y + sin(a) * r, X: 60, Y: 22, v: .62, t: -.05 * i - .12, a: i, faz: () => { this.mao++; Som.toca('luz', 1 + i % 8); } }); } }
  /* conversa na cena: [quem, fala, faz] ... quem: 0 ele, 1 ela, ou o nome de outra pessoa */
  papo(falas, fim) { this.conversa = { falas, fim, i: 0, esp: 0 }; }
  diz(q, txt, d) { const v = typeof q === 'number' ? Som.fala(txt) : Som.dura(txt), s = d || (v ? v + .4 : 1.4 + txt.length * .052); if (typeof q === 'number') this.bal[q] = { txt, t: 0, d: s }; else Aviso(txt, 'fala', s, q); return s; }
  dizJunto(txt, fim, op = {}) { const v = Som.fala('@j ' + txt); this.jun = { txt, t: 0, dur: max(op.dur || 3, v + 1.4), espera: op.espera ?? 1, fim, conta: op.conta ?? 1 }; this.bal = [null, null]; Som.toca('junto'); }
  passo(h) {
    if (this.lento > 0) { this.lento -= h; h *= .28; } this.t += h; if (this.agenda.length) { const v = this.agenda.filter(a => a[0] <= this.t); if (v.length) { this.agenda = this.agenda.filter(a => a[0] > this.t); for (const a of v) a[1](); } } this.treme = max(0, this.treme - h * 2.4); this.pisca = max(0, this.pisca - h * 2.6); this.escuro = max(0, this.escuro - h * 2.2); E.pAcao -= h;
    const f = Dedo.fila.splice(0); for (const [k, x, y] of f) { if (k === 'd') { Dedo.on = 1; Dedo.x0 = x; Dedo.y0 = y; Dedo.x = x; Dedo.y = y; if (this.jun && !this.jun.gesto) E.pAcao = .13; else if (!this.trava && this.aperta) this.aperta(x, y); } else { const dx = x - Dedo.x, dy = y - Dedo.y; Dedo.x = x; Dedo.y = y; if (k === 'm') { if (Dedo.on && !this.trava && !this.jun && this.arrasta) this.arrasta(x, y, dx, dy); } else { if (Dedo.on && this.larga) this.larga(x, y); Dedo.on = 0; } } }
    for (const q of [0, 1]) { const b = this.bal[q]; if (b && (b.t += h) > b.d) this.bal[q] = null; } const C = this.conversa; if (C && !this.jun && (C.i || (C.fila = (C.fila || 0) + h) > 5 || Som.resta() < .12)) { C.esp -= h; if (C.esp <= 0) { if (C.i < C.falas.length) { const [q, s, faz] = C.falas[C.i++]; C.esp = s ? this.diz(q, s) : .3; if (faz) faz(this); } else { this.conversa = null; if (C.fim) C.fim(this); } } }
    if (this.jun) this.passoJun(h); if (this.cada) this.cada(h); Fase.prototype.particulas.call(this, h);
  }
  passoJun(h) {
    const j = this.jun; j.t += h; if (j.gesto) { const u = j.g += h; if (u > .34 && !j.pum) { j.pum = 1; this.lento = .16; treme([20, 30, 45]); Som.toca('conect', this.conects); Som.fala('@conect' + (1 + this.conects % 3)); if (j.conta) this.conects++; this.abalo = this.t; if (this.aoConect) this.aoConect(j); } if (u > 1.25) { const f = j.fim; this.jun = null; if (f) f(this); } } else if (E.pAcao > 0 && j.t > .25) { E.pAcao = 0; j.gesto = 1; j.g = 0; } else if (!j.espera && j.t > j.dur) { const f = j.fim; this.jun = null; Som.toca('perdeu'); if (f) f(this, 1); }
  }
  placar() { if (Jogo.cena !== this) return; if (this.totLuz) Telas.conta(this.mao, '#nluz'); const s = this.conects + '/' + this.totCon; if ($('#ncon').textContent !== s) Telas.conta(s, '#ncon'); if (this.kmTxt) Telas.km(...this.kmTxt()); const j = this.jun, r = j ? (j.gesto ? null : 'Conect!') : this.botao ? this.botao() : null; Telas.botao(r, this.comPulo ? 0 : 1); $('#bacao').classList.toggle('conect', r === 'Conect!'); }
  sai() { }
  /* os dois lado a lado. X, Y: meio dos pés; e: tamanho. cobre: função que tapa as pernas */
  dois(c, X, Y, e, op = {}) {
    const j = this.jun, t = this.t, g = j && j.gesto ? lim(j.g / .22) : 0, P = this.x; for (const q of [0, 1]) { const s = q ? 1 : -1, x = mix(P[q], s * DEDO * e / 2, suave(g)), po = this.poses[q]; let a = 'parado', u = t / 3.4 + q * .4, f = op.vira ? op.vira[q] : -s; if (g > .5) { a = 'conect'; u = lim((j.g - .1) / .3); f = -s; } else if (po) [a, u] = [po[0], po[1] === undefined ? t / 1.4 : po[1]]; c.save(); c.translate(X + x, Y); c.scale(e, e); if (op.sombra) sombra(c, -3, .6, 38, .4); const o = { x: 0, y: 0, f, pisca: resto(t + q * 1.7, 4) < .13 }; pessoa(c, (this.roupas || ['ec', 'al'])[q], a, u, o); if (this.naCabeca && this.naCabeca.q === q) { c.translate(3 * f, -46); this.naCabeca.d(c); } c.restore(); this['pe' + q] = [X + x, Y]; }
    this.fx = X; this.fy = Y - 30.6 * e; this.fe = e;
  }
  /* balões, círculo do conect e a estrela. Vai por cima de tudo */
  desenhaJunto(c, z = 1, zx = 0, zy = 0) {
    const j = this.jun, X = x => x * z + zx, Y = y => y * z + zy, e = this.fe || 1.9; if (!this.pe0) return; const xa = X(this.pe0[0]), xb = X(this.pe1[0]), y0 = Y(this.pe0[1] - 57 * e), y1 = Y(this.pe1[1] - 57 * e), yt = (y0 + y1) / 2;
    for (const q of [0, 1]) { const b = this.bal[q]; if (b) balaoTxt(c, q ? xb : xa, q ? y1 : y0, b.txt, min(b.t / .2, (b.d - b.t) / .12), q ? -1 : 1, EMPE ? 170 : 200, 13); }
    if (j && !j.gesto) { const k = lim(j.t / .22), tr = sin(this.t * 30) * .6 * max(0, 1 - j.t * 1.5), m = (xa + xb) / 2; c.font = letra(15); const w = max(40, c.measureText(j.txt).width + 24), d = max(abs(xb - xa) / 2, w / 2 + 6); c.save(); for (const s of [-1, 1]) { c.save(); c.translate(m + s * d, ((s < 0) === (xa <= xb) ? y0 : y1) + tr * s); c.scale(1.16, 1.16); balao(c, 0, 0, j.txt, k, s); c.restore(); } c.restore(); const r = j.espera ? 1 : 1 - lim(j.t / j.dur), my = yt - 16; c.lineCap = 'round'; c.strokeStyle = 'rgba(40,16,10,.3)'; c.lineWidth = 7; c.beginPath(); c.arc(m, my, 15, 0, TAU); if (d * 2 - w > 44) { c.stroke(); c.strokeStyle = r > .3 ? '#ffd35a' : '#ff7a5a'; c.lineWidth = 4.4; c.beginPath(); c.arc(m, my, 15, -PI / 2, -PI / 2 + TAU * r); c.stroke(); bola(c, m, my, 11.4, 11.4, '#fffdf6'); c.save(); c.translate(m, my + 1.4); c.fillStyle = c.strokeStyle = '#d8476a'; c.beginPath(); ICONES.conect(c, (x0, y0, x1, y1) => { c.moveTo(x0, y0); c.lineTo(x1, y1); }); c.restore(); } }
    if (this.abalo !== undefined && this.abalo !== null) { const u = (this.t - this.abalo) / .75; if (u < 1) letreiroConect(c, X(this.fx), Y(this.fy), u, this.t, 1.2); else this.abalo = null; }
  }
  desenha(c) {
    const tr = semMov() ? 0 : this.treme, t = this.t; c.setTransform(S, 0, 0, S, 0, 0); c.save(); if (tr) c.translate(tr * 6 * sin(t * 61), tr * 5 * cos(t * 53)); this.pinta(c); c.restore(); for (const p of this.pt) { if (p.t < 0) continue; if (p.lamp) fig(c, 'lz_lampada', p.a + p.t * 12, p.x, p.y, 1.1); else if (p.d) p.d(c, p); else if (p.luz) { c.globalCompositeOperation = 'lighter'; brilho(c, p.x, p.y, p.r * 3.2, p.cor, lim(1 - p.t / p.v)); c.globalCompositeOperation = 'source-over'; } else sopro(c, p.x, p.y, p.r * (1.5 + p.t * 2.4), p.cor, lim(1 - p.t / p.v) * .62); }
    vinheta(c); if (this.porcima) this.porcima(c); if (this.pisca > 0) { c.globalAlpha = lim(this.pisca); c.fillStyle = this.corPisca; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; } if (this.escuro > 0) { c.globalAlpha = lim(this.escuro); c.fillStyle = '#120d12'; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; } this.desenhado = 1;
  }
  mira() { }
}
function letreiroConect(c, x, y, u, t, e = 1) { c.save(); c.translate(x, y); c.scale(e, e); faiscaConect(c, 0, 0, u, t); const k = lim(u / .2), s = mola(k); c.translate(0, -46 - 12 * u); c.scale(s, s); c.rotate(-.05); c.globalAlpha = 1 - faixa(.75, 1, u); c.font = letra(30); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#a82a54'; c.lineWidth = 8; c.strokeText('conect!', 0, 0); c.strokeStyle = '#ff8aa8'; c.lineWidth = 3; c.strokeText('conect!', 0, 0); c.fillStyle = '#fffaf0'; c.fillText('conect!', 0, 0); c.restore(); }
