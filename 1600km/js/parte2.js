'use strict';
/* Parte 2 · 0 km: a lista das fases, o que cada uma usa, o postal do fim e o que fica guardado */
Object.assign(CAPS, {
  11: { nome: 'A praia', onde: 'Sábado, 9h. Os dois e a Amora.' }, 12: { nome: 'O cinema', onde: 'Sábado, sessão das nove.' }, 13: { nome: 'A Amora', onde: 'Segunda, 7h10. Alguém esqueceu o celular.' }, 14: { nome: 'Noite da pizza', onde: 'Domingo. Todo mundo com fome.' }, 15: { nome: 'Na mesma hora', onde: 'Ele lá, ela cá. O mesmo passo.' },
  16: { nome: 'Sem sinal', onde: 'Caiu a ligação. Liga de novo.' }, 17: { nome: 'Parede por parede', onde: 'Um lote, um guindaste e um prumo.' }, 18: { nome: 'A tinta', onde: 'Que cor vai ser a casa?' }, 19: { nome: 'A mudança', onde: 'Cabe tudo na picape. Cabe?' }, 20: { nome: 'O temporal', onde: 'A primeira noite na casa.' }, 21: { nome: 'Zero km', onde: 'A casa de vocês.' },
});
const ORDEM2 = [11, 12, 14, 13, 15, 16, 17, 18, 19, 20, 21]; ORDEM2.forEach((c, i) => { ROTULO[c] = c === 21 ? 'Parte 2, final' : 'Parte 2, fase ' + (i + 1); });
/* cria: a cena; alt: altura do mundo; mus: música; amb: sons de fundo; toque: quais botões aparecem */
const MODO = {
  11: { cria: () => new Dupla(11), alt: 336, mus: 'praia', amb: { vento: .02, agua: .05, aves: .4 }, dois: 1 },
};
Object.assign(PACS, { 11: ['base', 'p2', 'areia', 'praia', 'agua', 'bg_ilhas', 'bg_orla'], t2: ['base', 'p2', 'areia', 'praia', 'bg_ilhas', 'bg_orla'] });
const musDe = c => MODO[c] ? MODO[c].mus : TRILHA[c];
const Parte2 = {
  d() { if (!D.p2 || typeof D.p2 !== 'object') D.p2 = {}; const p = D.p2; p.cap = p.cap || 11; p.pode = Array.isArray(p.pode) ? p.pode : [11]; p.luz = p.luz || {}; p.con = p.con || {}; p.selo = p.selo || {}; p.casa = p.casa || {}; return p; },
  pode(c) { return Parte2.d().pode.includes(c); },
  feitas() { return ORDEM2.filter(c => c !== 21 && Parte2.existe(c)); }, existe(c) { return !!MODO[c]; },
  lista() { return ORDEM2.filter(Parte2.existe); },
  luzes() { return Object.values(Parte2.d().luz).reduce((a, b) => a + b, 0); }, conects() { return Object.values(Parte2.d().con).reduce((a, b) => a + b, 0); },
  depois(c) { const L = Parte2.lista(), i = L.indexOf(c); return L[min(L.length - 1, i + 1)]; },
  /* fim de fase: guarda o que juntou e mostra o postal */
  fim(F, r) {
    const p = Parte2.d(), c = F.cap, n = (F.mao || 0) + (F.guardou_ || 0), tot = r.totLuz ?? F.totLuz ?? 0, k = F.conects || 0, tk = F.totCon || 0, prox = Parte2.depois(c); F.trava = 1e9; Som.toca('fim'); treme(30); let s = 0; if (tot && n >= tot * .9) s |= 1; if (!tk || k >= tk) s |= 2; if (r.limpo ?? !(F.quedas || F.danos)) s |= 4;
    p.luz[c] = max(p.luz[c] || 0, n); p.con[c] = max(p.con[c] || 0, k); p.selo[c] = (p.selo[c] || 0) | s; if (!p.pode.includes(prox)) p.pode.push(prox); p.cap = prox; salva(); const linhas = [...(tot ? [['Luzes', `${n} de ${tot}`]] : []), ...(tk ? [['Conects', `${k} de ${tk}`]] : []), ...(r.linhas || [])];
    setTimeout(() => { if (Jogo.cena !== F) return; Telas.hud(0); Aviso(0); Telas.postal(c, { ...r, linhas, selos: s, prox }); }, 500);
  },
};
const POSTAIS = { 11: (c, t) => Praia.postal(c, t) }, SELOS = [['luz', 'Quase todas as luzes'], ['conect', 'Todos os conects'], ['limpo', 'Sem tombo e sem trombada']];
/* desenho dos postais: 300 x 165 */
Telas.postal = function (cap, r) {
  const c = CAPS[cap], f = Telas.mostra(`<section id="postal"><div class="ft"><canvas width="600" height="330"></canvas><p>${r.frase || ''}</p></div><div class="tx"><h2>${c.nome}</h2><dl>${r.linhas.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><ul>${SELOS.map(([n, t], i) => `<li class="${r.selos >> i & 1 ? 'ok' : ''}" title="${t}"><i>${r.selos >> i & 1 ? '✓' : ''}</i>${(r.nomesSelos || [])[i] || t}</li>`).join('')}</ul></div><div class="dois"><button class="pl marrom bt" data-a="menu">Menu</button><button class="pl amarela bt" data-a="vai">${r.botao || (r.prox === 21 ? 'Ver a casa' : r.prox === cap ? 'Jogar de novo' : 'Próxima fase')}</button></div></section>`, 'postal', '780px');
  const k = f.querySelector('canvas'), g = k.getContext('2d'), t0 = performance.now(), faz = () => { if (!k.isConnected) return; requestAnimationFrame(faz); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 300, 165); try { POSTAIS[cap] && POSTAIS[cap](g, (performance.now() - t0) / 1000, r); } catch (e) { if (!Telas.erroP) { Telas.erroP = 1; console.error(e); } } }; faz();
  f.querySelector('[data-a=vai]').focus({ preventScroll: true }); setTimeout(() => { Som.toca('carimbo'); treme(35); }, 640); setTimeout(() => { if (k.isConnected && r.frase) Som.fala(r.frase); }, 1100); f.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; Som.toca('botao'); Telas.fecha(); if (a === 'menu') Jogo.menu(); else Jogo.abre(r.prox); };
};
/* ---------- lista de fases com as duas partes ---------- */
Telas.fases = function (parte) {
  parte = parte || Telas.parte(); const p = Parte2.d(), L = parte === 2 ? Parte2.lista() : ORDEM, cel = i => {
    const c = CAPS[i], ok = parte === 2 ? Parte2.pode(i) : i === 8 || i === 7 || i <= D.pode, n = parte === 2 ? p.luz[i] : i > 6 ? 0 : D.cofre[i], r = /(\d+)$/.exec(ROTULO[i]), s = parte === 2 && p.selo[i] ? `<em>${[0, 1, 2].map(q => `<i class="${p.selo[i] >> q & 1 ? 'ok' : ''}"></i>`).join('')}</em>` : ''; return `<button class="fs" data-c="${i}" ${ok ? '' : 'disabled'} style="background-image:url(img/f${i}.webp)">${s}<span><b>${r ? r[1] + '. ' : ''}${c.nome}</b><small>${ok ? (n ? n + (parte === 2 ? ' luzes' : ' tijolos no cofre') : c.onde) : 'Termina a anterior'}</small></span></button>`;
  }, f = Telas.mostra(`<div class="topo"><div class="abas"><button class="${parte === 1 ? 'on' : ''}" data-p="1">Parte 1</button><button class="${parte === 2 ? 'on' : ''}" data-p="2">Parte 2</button></div><button class="pl amarela bt" data-c="0">Voltar</button></div><div class="fases">${L.map(cel).join('')}</div>`, 'fases', '980px');
  f.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; Som.toca('botao'); if (b.dataset.p) return Telas.fases(+b.dataset.p); Telas.fecha(); if (+b.dataset.c) Jogo.abre(+b.dataset.c); };
};
Telas.parte = () => D.parte || (D.fim ? 2 : 1);
Telas.menu = function () {
  const dois = Telas.parte() === 2, p = Parte2.d(), novo = p.pode.length < 2 && !Object.keys(p.luz).length, c = D.cap !== PADRAO.cap || D.pode > 1; $('#menu').hidden = false; $('#portico p').textContent = dois ? 'Os dois, no mesmo lugar' : 'Inocência até a Serra'; $('#portico h1').textContent = dois ? '0 km' : '1.600 km'; $('#portico').classList.toggle('dois', dois); $('#bjogar').textContent = dois ? (novo ? 'Começar' : p.fim && p.cap === 21 ? 'Ver a casa' : 'Continuar') : D.fim ? 'Jogar de novo' : c ? 'Continuar' : 'Começar'; $('#bdela').textContent = 'Jogar com a Alicia'; $$('#partes button').forEach(b => b.classList.toggle('on', +b.dataset.p === (dois ? 2 : 1)));
};
/* ---------- tela inicial da parte 2: praia de tarde, os dois e a Amora ---------- */
const Titulo2 = {
  desenha(c, t, k) {
    const y0 = VH * (EMPE ? .7 : .8), cam = { x: 260 + (semMov() ? 0 : t * 3), y: 0, vy: 0 }; c.setTransform(S, 0, 0, S, 0, 0); Fundo.praia(c, cam, y0, t, .3 + .08 * sin(t * .05)); c.save(); c.translate(-cam.x, 0); const L = 320 * ceil(VW / 320 + 2), X0 = floor(cam.x / 320) * 320; terreno(c, 'areia', { x: X0, w: L, yl: y0 + 12, yr: y0 + 12, b: VH + 60, ld: 1, le: 1 }, { y: 0 }); c.restore();
    const X = EMPE ? VW * .54 : VW * .74, Y = y0 + 14, e = EMPE ? 1.5 : 1.66; c.save(); c.translate(X, Y); c.scale(e, e); c.save(); c.translate(-6, 2); c.rotate(-.07); fig(c, 'pa_guardasol_a', 0, 0, 0, 1.1); c.restore(); const pes = (n, x, f, q) => { sombra(c, x - 3, .6, 38, .4); const L = FIG[n] ? FIG[n].q.length : 12, u = resto(t / 3.4 + q, 1) * L, i = floor(u); fig(c, n, i, x, 0, 1, f); c.globalAlpha = u - i; fig(c, n, (i + 1) % L, x, 0, 1, f); c.globalAlpha = 1; }; pes('ep_parado', -30, 1, 0); pes('ap_parado', 8, -1, .4); sombra(c, 46, .6, 34, .4); fig(c, 'am_senta', t * 10, 48, .8, 1, -1); c.restore();
    vinheta(c); if (k < 1) { c.globalAlpha = 1 - k; c.fillStyle = cai(c, 0, 0, 0, VH, '#5fb4d2', [.6, '#fbe3b2'], '#e8b070'); c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }
  },
};
