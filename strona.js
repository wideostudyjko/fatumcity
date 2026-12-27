'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], U = window.USTAWIENIA || {}, spokoj = matchMedia('(prefers-reduced-motion: reduce)').matches, html = document.documentElement;
const oszczednie = navigator.connection?.saveData === true;
function toast(t) { const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); e.textContent = t; setTimeout(() => e.remove(), 2600); }
if (U.gra) $$('[data-gra]').forEach(a => a.href = U.gra);
$$('[data-wlasciciel]').forEach(e => { if (U.wlasciciel) e.textContent = U.wlasciciel; });
$$('[data-email]').forEach(e => { if (U.email) { e.textContent = ''; const a = document.createElement('a'); a.href = 'mailto:' + U.email; a.textContent = U.email; e.append(a); } });

/* ---------- pora dnia: suwak steruje obrazem i kolorami całej strony ---------- */
const suwak = $('#h'), CZAS = [450, 750, 1040, 1300];
const pora = { v: +(html.dataset.v || 200), na: null };
function ustaw(v, zdarzenie) {
  pora.v = v; const w = v / 100, i = Math.min(2, Math.floor(w)), f = w - i, t = Math.round((CZAS[i] + (CZAS[i + 1] - CZAS[i]) * f) / 10) * 10, s = (t / 60 | 0) + ':' + String(t % 60).padStart(2, '0');
  if (suwak) { suwak.value = v; suwak.setAttribute('aria-valuetext', s); $('#hh').value = s; }
  html.dataset.pora = v > 250 ? 'noc' : 'dzien'; $$('.pora').forEach(b => b.textContent = v > 250 ? 'Włącz dzień' : 'Włącz noc'); $('meta[name=theme-color]').content = v > 250 ? '#0b1430' : '#1c3a6b'; pora.na?.();
}
suwak?.addEventListener('input', () => ustaw(+suwak.value));
let bieg = 0; function plyn(cel) { cancelAnimationFrame(bieg); if (spokoj || !suwak) return ustaw(cel); const a = pora.v, t0 = performance.now(); const k = n => { const t = Math.min(1, (n - t0) / 900), e = t * t * (3 - 2 * t); ustaw(a + (cel - a) * e); if (t < 1) bieg = requestAnimationFrame(k); }; bieg = requestAnimationFrame(k); }
$$('.pora').forEach(b => b.addEventListener('click', () => plyn(pora.v > 250 ? 110 : 300)));
ustaw(pora.v);

/* ---------- obraz z głębią: mapa odległości wyrenderowana z gry, rysowana na karcie graficznej ---------- */
(() => {
  const cv = $('#scena'); if (!cv || oszczednie) return; const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return;
  const P = gl.createProgram(), sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(P, o); };
  sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}');
  sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform sampler2D A,B,D;uniform float f,dl;uniform vec2 s,o,m;
float g(vec2 q){return texture2D(D,vec2(q.x,1.-q.y)).r;}
void main(){vec2 c=vec2(.61,.47),b=o+u*s;b=c+(b-c)*.955;vec2 q=b;for(int i=0;i<7;i++){float d=g(q);q=b+m*(d-.16)-(b-c)*dl*d;}q=clamp(q,.002,.998);vec2 t=vec2(q.x,1.-q.y);gl_FragColor=vec4(mix(texture2D(A,t).rgb,texture2D(B,t).rgb,f),1.);}`);
  gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return; gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const L = n => gl.getUniformLocation(P, n), lA = L('A'), lB = L('B'), lD = L('D'), lf = L('f'), ls = L('s'), lo = L('o'), lm = L('m'), ld = L('dl'), T = {}, czek = {};
  const wczyt = n => czek[n] ??= new Promise((ok, zle) => { const i = new Image(); i.onload = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); T[n] = t; ok(); rysuj(); }; i.onerror = zle; i.src = n; });
  let mx = 0, my = 0, tx = 0, ty = 0, widac = true, petla = 0; const wsp = () => { const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 1.75); cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); const ob = 1.6, ek = W / H; if (ek > ob) { const h = ob / ek; return [1, h, 0, (1 - h) * .6]; } const w = ek / ob; return [w, 1, (1 - w) * .62, 0]; }; let S = wsp();
  function rysuj() { const w = pora.v / 100, i = Math.min(2, Math.floor(w)), f = w - i, a = `ulica-${i + 1}.webp`, b = `ulica-${i + 2}.webp`; if (f < .999) wczyt(a).catch(() => { }); if (f > .001) wczyt(b).catch(() => { }); const A = T[a], B = T[b], D = T['glebia.webp']; if (!D || f < .999 && !A || f > .001 && !B) return; [[0, A || B, lA], [1, B || A, lB], [2, D, lD]].forEach(([n, t, u]) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); }); gl.uniform1f(lf, f); gl.uniform2f(ls, S[0], S[1]); gl.uniform2f(lo, S[2], S[3]); gl.uniform2f(lm, mx * .055, my * .03); gl.uniform1f(ld, spokoj ? 0 : Math.min(.16, scrollY / innerHeight * .2)); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add('on'); }
  const wolniej = matchMedia('(pointer:coarse)').matches; let nk = 0; function krok(t) { petla = 0; if (wolniej && ++nk & 1 && widac && !document.hidden) { petla = requestAnimationFrame(krok); return; } if (!widac || document.hidden) return; const s = performance.now() / 1000; const cx = tx + Math.sin(s * .35) * .35, cy = ty + Math.cos(s * .27) * .25; mx += (cx - mx) * .06; my += (cy - my) * .06; rysuj(); petla = requestAnimationFrame(krok); }
  const rusz = () => { if (!petla && !spokoj && widac && !document.hidden) petla = requestAnimationFrame(krok); };
  pora.na = () => { if (!petla) rysuj(); }; addEventListener('resize', () => { S = wsp(); rysuj(); }); document.addEventListener('visibilitychange', rusz);
  if (matchMedia('(hover:hover)').matches) $('.top').addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; });
  new IntersectionObserver(([e]) => { widac = e.isIntersecting; rusz(); }).observe(cv); cv.addEventListener('webglcontextlost', () => { cv.classList.remove('on'); widac = false; });
  const start = () => wczyt('glebia.webp').then(() => { rysuj(); rusz(); }).catch(() => { }); 'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 300);
})();

/* ---------- film ---------- */
(() => {
  const k = $('.kino'); if (!k) return; const V = $$('video', k), B = $$('[data-film]', k), pz = $('.pauza', k); let nr = 0, stop = spokoj || oszczednie, wid = false;
  const stan = () => pz.textContent = stop ? 'Odtwórz' : 'Zatrzymaj'; const graj = () => { V.forEach((v, i) => { v.classList.toggle('on', i === nr); if (i !== nr) v.pause(); }); B.forEach((b, i) => b.setAttribute('aria-pressed', i === nr)); const v = V[nr]; if (wid && !v.src) { v.poster = v.dataset.poster; if (!stop) v.src = v.dataset.src; } if (wid && !stop) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => { stop = true; stan(); }); } else v.pause(); stan(); };
  B.forEach((b, i) => b.addEventListener('click', () => { nr = i; graj(); })); pz.addEventListener('click', () => { stop = !stop; graj(); }); V.forEach((v, i) => v.addEventListener('ended', () => { if (i === nr) { nr = (nr + 1) % V.length; graj(); } }));
  new IntersectionObserver(([e]) => { wid = e.isIntersecting; graj(); }, { rootMargin: '0px 0px -8% 0px' }).observe(k);
})();

/* ---------- mapa ---------- */
const mapa = (() => {
  const sv = $('#plan'); if (!sv) return null; const M = JSON.parse($('#miejsca-dane').textContent), G = $('#piny'), ul = $('.miejsca'), NS = 'http://www.w3.org/2000/svg', FULL = [-760, -790, 1500, 1520]; let vb = [...FULL], kat = 'wszystko', wyb = null, anim = 0;
  const skala = () => vb[2] / Math.max(1, sv.clientWidth), dop = b => { const r = sv.clientHeight / Math.max(1, sv.clientWidth), cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2; let w = Math.max(b[2], b[3] / r); return [cx - w / 2, cy - w * r / 2, w, w * r]; };
  const L = M.map(m => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pin'); g.innerHTML = `<circle r="9"/><text y="-15"></text>`; g.lastChild.textContent = m.n; g.addEventListener('click', () => { if (!ruch) pokaz(m.id, 0); }); G.append(g); const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = m.n; b.addEventListener('click', () => pokaz(m.id, 1)); li.append(b); ul.append(li); return { m, g, li, b }; });
  function rys() { sv.setAttribute('viewBox', vb.map(v => v.toFixed(1)).join(' ')); const s = skala(), blisko = vb[2] < 620; for (const q of L) { const on = kat === 'wszystko' || q.m.k === kat, w = q.m.id === wyb; q.g.style.display = on || w ? '' : 'none'; q.g.setAttribute('transform', `translate(${q.m.x} ${q.m.z}) scale(${(s * (w ? 1.45 : 1)).toFixed(3)})`); q.g.classList.toggle('wyb', w); q.g.lastChild.style.display = w || blisko ? '' : 'none'; } $('#dzielnice').style.fontSize = ''; $$('#dzielnice text').forEach(t => t.setAttribute('transform', `translate(${t.dataset.x} ${t.dataset.z}) scale(${s.toFixed(3)})`)); }
  function jedz(cel) { cancelAnimationFrame(anim); cel = dop(cel); if (spokoj) { vb = cel; return rys(); } const a = [...vb], t0 = performance.now(); const k = n => { const t = Math.min(1, (n - t0) / 600), e = 1 - Math.pow(1 - t, 3); vb = a.map((v, i) => v + (cel[i] - v) * e); rys(); if (t < 1) anim = requestAnimationFrame(k); }; anim = requestAnimationFrame(k); }
  function pokaz(id, lec) { const q = L.find(q => q.m.id === id); if (!q) return; wyb = id; for (const o of L) o.b.toggleAttribute('aria-current', o === q), o === q && o.b.setAttribute('aria-current', 'true'); if (lec) jedz([q.m.x - 230, q.m.z - 230, 460, 460]); else rys(); if (!q.li.hidden) ul.scrollTo({ top: q.li.offsetTop - ul.offsetTop - 60, behavior: spokoj ? 'auto' : 'smooth' }); }
  const zoom = (k, cx = .5, cy = .5) => { const w = Math.min(3000, Math.max(160, vb[2] * k)), f = w / vb[2]; vb = [vb[0] + vb[2] * cx * (1 - f), vb[1] + vb[3] * cy * (1 - f), w, vb[3] * f]; rys(); };
  $('#bliz').addEventListener('click', () => zoom(.7)); $('#dal').addEventListener('click', () => zoom(1.43)); $('#cale').addEventListener('click', () => { wyb = null; jedz(FULL); });
  $$('.filtry [data-kat]').forEach(b => b.addEventListener('click', () => { kat = b.dataset.kat; $$('.filtry [data-kat]').forEach(o => o.setAttribute('aria-pressed', o === b)); L.forEach(q => q.li.hidden = kat !== 'wszystko' && q.m.k !== kat); ul.scrollTop = 0; rys(); }));
  const D = new Map(); let ruch = false, od = 0; sv.addEventListener('pointerdown', e => { D.set(e.pointerId, [e.clientX, e.clientY]); ruch = false; od = 0; cancelAnimationFrame(anim); }); addEventListener('pointermove', e => { const p = D.get(e.pointerId); if (!p) return; const s = skala(), dx = e.clientX - p[0], dy = e.clientY - p[1]; if (D.size === 1) { od += Math.abs(dx) + Math.abs(dy); if (od > 6) ruch = true; vb[0] -= dx * s; vb[1] -= dy * s; rys(); } else if (D.size === 2) { ruch = true; const o = [...D.entries()].find(([k]) => k !== e.pointerId)[1], r = sv.getBoundingClientRect(), a = Math.hypot(p[0] - o[0], p[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (a && b) zoom(a / b, ((e.clientX + o[0]) / 2 - r.left) / r.width, ((e.clientY + o[1]) / 2 - r.top) / r.height); } p[0] = e.clientX; p[1] = e.clientY; }); const pusc = e => D.delete(e.pointerId); addEventListener('pointerup', pusc); addEventListener('pointercancel', pusc);
  sv.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = sv.getBoundingClientRect(); zoom(e.deltaY > 0 ? 1.15 : .87, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, { passive: false });
  new ResizeObserver(() => { vb = dop(wyb ? vb : FULL); rys(); }).observe(sv); return { pokaz: id => { $('[data-kat=wszystko]').click(); $('#mapa').scrollIntoView({ behavior: spokoj ? 'auto' : 'smooth' }); setTimeout(() => pokaz(id, 1), spokoj ? 0 : 450); } };
})();

/* ---------- prace ---------- */
(() => { const l = $('.lista'); if (!l) return; const K = $('.karta'); l.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', l).forEach(o => o.setAttribute('aria-pressed', o === b)); $('h3', K).textContent = b.textContent; $('p', K).textContent = b.dataset.o; $('#nm').dataset.id = b.dataset.m; if (innerWidth <= 900 && K.getBoundingClientRect().top < 0) K.scrollIntoView({ behavior: spokoj ? 'auto' : 'smooth', block: 'start' }); }); $('#nm').addEventListener('click', e => mapa?.pokaz(e.target.dataset.id)); })();

/* ---------- los ---------- */
(() => {
  const s = $('.los'); if (!s) return; const Z = JSON.parse($('#los-dane').textContent), O = $$('.okno div', s), ost = [-1, -1, -1]; let kr = false, wynik = '';
  const R = n => { const u = new Uint32Array(1); crypto.getRandomValues(u); return u[0] % n; }, sp = t => { const e = document.createElement('span'); e.textContent = t; return e; };
  $('#krec').addEventListener('click', async () => { if (kr) return; kr = true; const W = Z.map((z, i) => { let k; do k = R(z.length); while (k === ost[i]); ost[i] = k; return z[k]; });
    await Promise.all(O.map((o, i) => { const st = o.lastElementChild?.textContent || '?', h = o.parentElement.clientHeight, n = spokoj ? 0 : 10 + i * 5, F = [sp(st)]; for (let q = 0; q < n; q++) F.push(sp(Z[i][R(Z[i].length)][0])); F.push(sp(W[i][0])); o.replaceChildren(...F); if (spokoj) { o.replaceChildren(sp(W[i][0])); return; } return o.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-(F.length - 1) * h}px)` }], { duration: 1100 + i * 450, easing: 'cubic-bezier(.12,.7,.15,1)' }).finished.then(() => o.replaceChildren(sp(W[i][0]))); }));
    wynik = `${W[0][1]} ${W[1][1]} ${W[2][1]}`; $('#wynik').textContent = wynik; $('#podziel').hidden = false; $('#krec').textContent = 'Losuj jeszcze raz'; kr = false; });
  $('#podziel').addEventListener('click', async () => { const d = { title: 'Mój pierwszy dzień w Fatum City', text: 'Mój pierwszy dzień w Fatum City: ' + wynik, url: 'https://fatumcity.pl/' }; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.text + ' ' + d.url); toast('Skopiowano'); } } catch (e) { } });
})();

/* ---------- zdjęcia ---------- */
(() => { const d = $('#okno'); if (!d) return; const B = $$('.tasma button'); let i = 0; const p = n => { i = (n + B.length) % B.length; const m = $('img', B[i]), o = $('img', d); o.src = m.src; o.alt = B[i].textContent; $('p', d).textContent = B[i].textContent; }; B.forEach((b, n) => b.addEventListener('click', () => { p(n); d.showModal(); })); $('#nast').addEventListener('click', () => p(i + 1)); $('#pop').addEventListener('click', () => p(i - 1)); $('#zam').addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') p(i + 1); if (e.key === 'ArrowLeft') p(i - 1); }); })();

/* ---------- kontakt, wsparcie, film z YouTube ---------- */
(() => {
  const k = $('#kontakt'); if (!k) return; const L = $('#ln'), a = (h, t) => { const e = document.createElement('a'); e.className = 'btn'; e.href = h; e.textContent = t; e.rel = 'noopener'; L.append(e); }; const ok = u => /^https:\/\//.test(u || '');
  for (const [q, n] of [['tiktok', 'TikTok'], ['discord', 'Discord'], ['youtube', 'YouTube']]) if (ok(U[q])) a(U[q], n);
  if (U.email) { a('mailto:' + U.email, U.email); $('#pomysl').hidden = false; $('#f').addEventListener('submit', e => { e.preventDefault(); location.href = 'mailto:' + U.email + '?subject=' + encodeURIComponent('Pomysł do Fatum City') + '&body=' + encodeURIComponent($('#ft').value + '\n\nNick: ' + ($('#fn').value || 'brak')); }); }
  if (ok(U.wsparcie)) { $('#wsp').hidden = false; $('#wa').href = U.wsparcie; } k.hidden = !(L.children.length || ok(U.wsparcie));
  if (/^[\w-]{6,20}$/.test(U.film || '')) { const y = $('#yt'); y.hidden = false; y.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${U.film}?autoplay=1`; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true; f.title = 'Film z gry Fatum City'; f.style.cssText = 'width:100%;max-width:1100px;aspect-ratio:16/9;border:0;border-radius:6px'; y.replaceWith(f); }); }
})();

/* ---------- lista zmian: szukanie i filtry ---------- */
(() => { const q = $('#szukaj'); if (!q) return; let r = ''; const D = $$('.ver details'), f = () => { const t = q.value.trim().toLocaleLowerCase('pl'); let n = 0; for (const d of D) { let m = 0; const tyt = $('summary', d).textContent.toLocaleLowerCase('pl').includes(t); for (const li of $$('li', d)) { const on = (!r || li.dataset.r === r) && (!t || tyt || li.textContent.toLocaleLowerCase('pl').includes(t)); li.hidden = !on; m += on; } d.hidden = !m; if (t || r) d.open = !!m && t.length > 1; n += !!m; } $('#ile').textContent = n ? 'Wersje na liście: ' + n : 'Nic nie znaleziono. Spróbuj krótszego słowa.'; }; q.addEventListener('input', f); $$('[data-r]').forEach(b => b.tagName === 'BUTTON' && b.addEventListener('click', () => { r = b.dataset.r; $$('button[data-r]').forEach(o => o.setAttribute('aria-pressed', o === b)); f(); })); f(); })();

/* ---------- pasek z przyciskiem na telefonie i praca bez internetu ---------- */
(() => { const p = $('.pasek'), t = $('.top'), e = $('.end'); if (!p || !t) return; let a = true, b = false; const s = () => p.classList.toggle('on', !a && !b); new IntersectionObserver(([x]) => { a = x.isIntersecting; s(); }).observe(t); new IntersectionObserver(([x]) => { b = x.isIntersecting; s(); }).observe(e); })();
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
