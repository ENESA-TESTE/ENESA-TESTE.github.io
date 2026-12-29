'use strict';
/* O encontro e a casa */
const Final = {
  comeca(F) {
    const J = F.J, m = F.moca; let s = 0, t0 = F.t; Aviso(0); F.chegou = 0; F.trava = 1e9; J.vai = .9; J.pose = ['flor']; Som.musica('final'); Som.ambiente({ vento: .03, aves: .6 }); Jogo.placar(); F.texto = null; F.foco = { x: 4806, y: -822, k: 0 }; F.petala = 0; const nf = max(3, min(7, F.flores)), passa = x => { s = x; t0 = F.t; }, par = (a, x) => { F.par = [a, x]; J.some = m.some = a ? 1 : 0; };
    F.en.push({ sempre: 1, z: .4, x: 0, y: 0, d(c, F) { if (F.par && F.par[0]) { sombra(c, F.par[1] + 3, J.y + .6, 62, .42); pessoa(c, 'casal', F.par[0], F.t / 3.4, { x: F.par[1], y: J.y }); } } });
    F.cena = h => {
      const u = F.t - t0; F.foco.k = chega(F.foco.k, 1, 1.1, h); F.zoom = chega(F.zoom || 1, 1.5, .55, h); F.petala = chega(F.petala, s >= 3 ? 1 : 0, .8, h);
      if (s === 0) { if (J.x > 4700 && m.pose !== 'acena') { m.pose = 'acena'; Aviso('Você chegou!', 'fala', 2, 'Alicia'); } if (J.x > 4803) { J.vai = 0; J.vx = 0; J.x = 4803; F.chegou = 1; Jogo.placar(); m.pose = 'parado'; J.pose = ['entrega']; F.depois(.3, () => Aviso('São pra você.', 'fala', 1.7, 'Edson')); passa(1); } }
      if (s === 1 && u > 1.4) { m.pose = 'flor'; J.pose = ['parado']; Som.toca('flor', 3); treme(20); F.faisca(4818, J.y - 34, '#ffd35a', 9, 60); passa(2); }
      if (s === 2) { if (u > .7) { J.x = chega(J.x, 4808, 5, h); m.x = chega(m.x, 4824, 5, h); } if (u > 1.5) { par('abraco', 4815); passa(3); treme([30, 60, 30]); Telas.hud(0); Aviso(0); F.texto = ['0 km', '']; } }
      if (s === 3 && u > 4.6) { const fim = () => { par('lado', 4815); F.texto = ['1.600 km.', 'Valeu cada um.']; Som.fala('1.600 km. Valeu cada um.'); passa(8); }; if (Final.outro) { passa(4); F.texto = null; Final.outro(F, passa, fim, nf, par); } else fim(); }
      if (Final.passo) Final.passo(F, s, u, h, passa, par);
      if (s === 8 && u > 5.4) passa(9);
      if (s === 9 && !F.acabou) { F.acabou = 1; Jogo.fimDeFase(F); }
    };
    F.porcima = c => {
      const p = F.petala; if (p > .01) for (let i = 0; i < 40; i++) { const v = resto(F.t * (.07 + .05 * fixo(i)) + fixo(i * 3), 1), x = fixo(i * 7) * VW + sin(F.t * 1.1 + i) * 26 - v * 30, y = v * (VH + 30) - 15, z = .7 + .8 * fixo(i * 11); c.save(); c.translate(x, y); c.rotate(F.t * (1 + fixo(i)) + i); c.scale(z, z * (.35 + .65 * abs(sin(F.t * 2 + i)))); c.globalAlpha = p * .95; const d = c.createLinearGradient(-5, 0, 5, 0); d.addColorStop(0, '#ffb014'); d.addColorStop(1, i % 4 ? '#ffd84a' : '#fff0b8'); c.fillStyle = d; c.beginPath(); c.moveTo(-5.4, 0); c.quadraticCurveTo(-1, -3.4, 5.4, 0); c.quadraticCurveTo(-1, 3.4, -5.4, 0); c.fill(); c.restore(); } c.globalAlpha = 1;
      if (F.texto) { F.tx = chega(F.tx || 0, 1, 2.4, 1 / 60); const [a, b] = F.texto, y = VH * (EMPE ? .2 : .2); c.globalAlpha = F.tx; const g = b === '' ? 58 : 30; c.lineJoin = 'round'; for (const [q, yy] of [[a, y], [b, y + 36]]) if (q) { c.font = letra(g); c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = 'rgba(24,62,82,.6)'; c.lineWidth = 7; c.strokeText(q, VW / 2, yy); escreve(c, q, VW / 2, yy, g, '#fffdf4'); } c.globalAlpha = 1; } else F.tx = 0;
    };
  },
};

const EXTRAS = [[80, 'varanda'], [120, 'jardim'], [165, 'balanço'], [205, 'caramelo']];
class Casa {
  constructor() { this.nome = 'casa'; this.jogavel = 0; this.cap = 6; this.t = 0; this.n = noCofre(); this.posto = 0; this.fim = 0; this.et = 0; this.cam = { x: 420, y: 0, vy: 0 }; this.TOT = 12 * 15; D.pode = max(D.pode, 6); D.fim = 1; salva(); Som.ambiente({ vento: .02, aves: .7 }); }
  placar() { }
  passo(h) {
    this.t += h; const t = this.t, n = this.n, k = faixa(2.6, 11.4, t), alvo = floor(this.TOT * k); if (this.posto < alvo) { this.posto = alvo; if ((this.posto / 6 | 0) !== this.ult) { this.ult = this.posto / 6 | 0; Som.toca('assenta', this.ult % 12); } }
    const m = [[.6, () => Aviso('2030. Um lote, uma placa e tudo que você guardou.', 'verde', 3.6)], [11.9, () => { Som.toca('muro'); treme(40); this.tremor = .7; }], [13, () => Som.toca('porta')], [13.8, () => { Som.toca('atende'); }], ...EXTRAS.filter(e => n >= e[0]).map((e, i) => [15 + i * .8, () => { Som.toca('flor', 1); this['x' + e[1]] = this.t; }]), [19.4, () => Som.musica('final')], [21.5, () => { const f = EXTRAS.find(e => n < e[0]); Aviso(f ? `${n} tijolos no cofre. Com ${f[0]} vem também o ${f[1]}.`.replace('o varanda', 'a varanda') : `${n} tijolos no cofre. Ficou completa, até com o caramelo.`, 'verde', 4.6); }], [27, () => { this.fim = 1; this.despede(); }]];
    while (this.et < m.length && t > m[this.et][0]) m[this.et++][1](); this.tremor = max(0, (this.tremor || 0) - h * 1.6);
  }
  despede() { Som.fala('@despede'); const f = Telas.mostra(`<h2>Isso foi um jogo.<br>A obra de verdade você já começou.</h2><div class="lista"><button class="pl amarela bt" data-a="dois">Continuar: a parte 2</button><button class="pl bt" data-a="crono">Ver o cronograma</button><button class="pl bt" data-a="menu">Menu</button></div>`, 'despede', '470px'); f.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; Som.toca('botao'); Telas.fecha(); if (a === 'crono') Telas.crono(() => Jogo.menu()); else if (a === 'dois') Jogo.abre(Parte2.d().cap); else Jogo.menu(); }; }
  desenha(c) {
    const t = this.t, y0 = VH * (EMPE ? .6 : .79), tr = semMov() ? 0 : (this.tremor || 0), luz = faixa(16, 23, t), s = n => this['x' + n] ? mola(lim((t - this['x' + n]) / .5)) : 0; c.setTransform(S, 0, 0, S, 0, 0); this.cam.x = 420 + t * 1.2; Fundo.serra(c, this.cam, y0 - 6, t);
    if (luz > .01) { c.globalAlpha = luz * .55; c.fillStyle = cai(c, 0, 0, 0, VH, '#ff9a5c', [.6, '#ffc98a'], 'rgba(255,190,120,.4)'); c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; } const e = EMPE ? 1.14 : min(1.36, VW / 484), X = EMPE ? VW * .5 : max(VW * .58, 286 * e), Y = y0 + 10; /* em tela mais estreita a cena encolhe, para a placa com o nome dos dois caber inteira */ c.save(); c.translate(X + sin(t * 60) * tr * 3, Y); c.scale(e, e);
    const L = ceil(VW / e / 320 + 1) * 320; terreno(c, 'pedra', { x: -L, w: L * 2, yl: 0, yr: 0, b: 420, ld: 1, le: 1 }, { y: -Y / e }); for (let i = -4; i < 5; i++) Enf.capim(c, i * 88 + 40 * fixo(i + 9), -9, 0, .8 + .4 * fixo(i), i % 2 ? 1 : -1);
    Enf.arvore(c, -166, -7, 158, 'a'); Enf.arvore(c, 214, -8, 122, 'c', -1); let k = s('balanço'); if (k) { const g = sin(t * 1.7) * .26 * k; c.save(); c.translate(-202, -84); c.rotate(g); c.scale(k, k); fig(c, 'lar_balanco', 0, 0, 0, 1.2); c.restore(); }
    // tijolo por tijolo
    const cols = 15, pr = this.posto, r = floor(pr / cols), q = pr % cols, pinta = faixa(13, 14.2, t); if (pinta < 1) { c.save(); if (r < 12) { c.beginPath(); c.rect(-140, -5 - r * 7 + 4.4, 300, 60 + r * 7); if (q) c.rect(-98, -12 - r * 7 + 4.4, q * 12.4, 7.2); c.clip(); } fig(c, 'lar_tijolo', 0, 0, 0); c.restore(); }
    if (pinta > 0) { c.save(); if (pinta < 1) { c.beginPath(); c.rect(-150, -160, mix(30, 290, pinta), 240); c.clip(); } fig(c, 'lar_casa', 0, 0, 0); c.restore(); }
    if (luz > .05 && pinta >= 1) { c.globalAlpha = luz; for (const x of [-54, 54]) fig(c, 'lar_janela', 0, x - 5.9, -47.6); c.globalCompositeOperation = 'lighter'; for (const x of [-60, 48]) brilho(c, x, -48, 46, '#ffc46a', .5); brilho(c, -12, -56, 40, '#ffc46a', .6); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    if (t > 11.4) { const u = lim((t - 11.4) / .5), qd = (1 - u * u) * -170; fig(c, 'lar_telhado', 0, 0, -89 + qd); if (t > 11.9 && t < 13) for (let i = 0; i < 10; i++) { const v = (t - 11.9) / 1.1; sopro(c, (i - 4.5) * 24 * (1 + v * .5), -84 - 10 * v, 10 + 22 * v, '#f3dcc4', .7 * (1 - v)); } if (t > 17) fumaca(c, 56, -172, 5, '#fffaf0', t * .7, .75); }
    k = s('varanda'); if (k) { c.save(); c.scale(1, k); fig(c, 'lar_varanda', 0, 0, 0); c.restore(); }
    k = s('jardim'); if (k) for (let i = 0; i < 10; i++) { const x = [-158, -146, -134, -44, 34, 46, 146, 158, 172, 186][i]; Enf.girassol(c, x, 7 + (i % 3) * 2, t, k * (.62 + .2 * fixo(i))); }
    if (D.flores && t > 17.6) { const n = min(15, ceil(D.flores / 5)); for (let i = 0; i < n; i++) { const g = mola(lim((t - 17.6 - i * .12) / .7)), x = i % 2 ? 182 + (i >> 1) * 13 : -146 - (i >> 1) * 11; if (g > .03) Enf.girassol(c, x, 10 + (i % 3) * 2.4, t, g * (.58 + .22 * fixo(i + 4))); } } // os que ela plantou na trilha
    if (EMPE) { terreno(c, 'pedra', { x: -L, w: L * 2, yl: 112, yr: 112, b: 520, ld: 1, le: 1 }, { y: -Y / e }); for (let i = -3; i < 4; i++) Enf.capim(c, i * 74 + 30 * fixo(i + 9), 104, 0, .8 + .4 * fixo(i), i % 2 ? 1 : -1); for (const [x, q, z] of [[-24, 'azul', 1.1], [8, 'rosa', 1], [104, 'azul', .9], [136, 'rosa', 1.1]]) Enf.hortensia(c, x, 116, q, z); for (let i = 0; i < 4; i++) Enf.girassol(c, 38 + i * 15, 118 + (i % 2) * 3, t, .7 + .12 * (i % 3)); }
    { const px = EMPE ? -104 : -236, py = EMPE ? 118 : 6; c.save(); c.translate(px, py); if (EMPE) c.scale(.9, .9); fig(c, 'lar_placa', 0, 0, 0); escreve(c, 'Casa do Edson', 0, -79, 12.4, '#fff'); escreve(c, 'e da Alicia', 0, -65, 12.4, '#fff'); escreve(c, t > 14 ? 'Entregue em 2030' : 'Previsão: 2030', 0, -50, 9.6, '#ffe2a0', 'center', 500); c.restore(); }
    // cofre que vira parede
    const cx = EMPE ? 136 : 158; if (t < 15.5) { c.globalAlpha = lim(15.5 - t); sombra(c, cx, 9, 70, .3); cofre(c, cx, 9, faixa(1.8, 2.6, t) * (1 - faixa(11.6, 12.2, t)), 9, t); c.globalAlpha = 1; if (t > 2.4 && t < 11.4) for (let i = 0; i < 7; i++) { const u = resto(t * 1.1 + i / 7, 1); tijolo(c, mix(cx, -96 + (q + .5) * 12, suave(u)), mix(-16, -5 - (r + .5) * 7, suave(u)) - sin(u * PI) * 50, .74, u * 6, i + t * 6); } }
    k = s('caramelo'); if (k) { const v = t * .5, x = 74 + sin(v) * 58, f = cos(v) > 0 ? 1 : -1, an = min(1, abs(cos(v)) * 3); c.save(); c.translate(x, 15); c.scale(k, k); fig(c, 'lar_caramelo', an > .4 ? x * f / 26 * 8 + 80 : 0, 0, 0, 1, f); c.restore(); }
    // os dois chegam
    if (t > 16.4) { const u = suave(lim((t - 16.4) / 4)), x = mix(EMPE ? 220 : 270, 30, u); sombra(c, x + 2, 12.6, 66, .4); if (u < 1) pessoa(c, 'casal', 'anda', x / PASSADA, { x, y: 12, f: -1 }); else pessoa(c, 'casal', 'olha', t / 3.4, { x, y: 12 }); }
    c.restore(); if (luz > .01) { c.globalAlpha = luz * .16; c.fillStyle = '#ff8a3c'; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; } vinheta(c);
  }
}
