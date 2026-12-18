// Bienvenida "Cabezazo" (versión aprobada): cae de golpe, se ríe, cambia a las Gafas 2 y se ríe fuerte.
window.Intro = function (pantalla, alTerminar) {
  const { el, box, cl, spring, tf, R } = window.caraUtil;
  const f = window.CARAS[0], G = f.gafas2;
  pantalla.innerHTML = '<div class="bv-glow"></div><svg class="bv-stage" viewBox="-195 -330 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><div class="bv-logo">' + window.LOGO_SVG + '</div><div class="bv-tap">Toca para empezar</div><div class="bv-fade"></div>';
  if (window.FondoAnimado) window.FondoAnimado(pantalla);
  const sv = pantalla.querySelector('svg'), glow = pantalla.querySelector('.bv-glow'), logo = pantalla.querySelector('.bv-logo'), tap = pantalla.querySelector('.bv-tap'), fade = pantalla.querySelector('.bv-fade');
  const { clip, P } = window.caraBuilder(sv);
  const S = 0.82;
  const root = el('g', {}, sv), body = el('g', {}, root);
  P({ d: f.cara.d, f: '#ffffff' }, body);
  const fc = el('g', { 'clip-path': clip(f.cara.d) }, body); f.faceclip.forEach(x => P(x, fc));
  P({ d: f.cara.d, s: '#000', w: f.cara.w }, body);
  const m = el('g', {}, body); const mp = box(f.boca.d);
  P(f.boca, m); const bi = el('g', { 'clip-path': clip(f.boca.d) }, m); f.clips.boca.forEach(x => P(x, bi)); P({ d: f.boca.d, s: '#000', w: f.boca.w }, m); f.mouthtop.forEach(x => P(x, m));
  const hair = el('g', {}, body); f.hairdet.forEach(x => P(x, hair));
  const gg = el('g', {}, body); const gp = box(f.gafas.d, true);
  const gmp = el('path', { d: f.gafas.d, fill: '#000' }, gg);
  const gi = el('g', { 'clip-path': clip(f.gafas.d) }, gg); P(f.gzona, gi); const gz = el('g', { 'clip-path': clip(f.gzona.d) }, gi); f.gzclip.forEach(x => P(x, gz));
  const sh1 = el('path', { d: 'M-14 -140L14 -140L44 140L16 140Z', fill: '#fff', opacity: .55 }, gi);
  const a2 = el('g', { 'clip-path': clip(G.forma.d), opacity: 0 }, gg); P(G.zona, a2); const z2 = el('g', { 'clip-path': clip(G.zona.d) }, a2); G.clip.forEach(x => P(x, z2));
  const sh2 = el('path', { d: 'M-14 -140L14 -140L44 140L16 140Z', fill: '#fff', opacity: .85 }, a2);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t0 = performance.now() - (quieto ? 4000 : 0), out = -1, lastM = -1, lastT = 0, phM = 0, phH = 0, phR = 0, vivo = true, termino = false;
  const sm = v => { v = cl(v); return v * v * (3 - 2 * v); };
  const swap = on => { const k = on ? 1 : 0; if (k !== lastM) { lastM = k; gmp.setAttribute('d', on ? G.forma.d : f.gafas.d); gi.setAttribute('opacity', on ? 0 : 1); a2.setAttribute('opacity', on ? 1 : 0); } };
  function frame(now) {
    if (!vivo) return;
    const t = Math.max(0, (now - t0) / 1000);
    let y = 0, sx = 1, sy = 1, zoom = 1, shx = 0, hop = 0, mo = 1, mx = 1, gy = 0, rot = 0, gl = 0;
    if (t < 0.3) { const q = t / 0.3; y = -720 * (1 - Math.pow(q, 2.4)); sx = 0.86; sy = 1.2; }
    else if (t < 0.95) { const e = t - 0.3, s = spring(e, 22, 6); sx = 1 + 0.3 * s; sy = 1 - 0.34 * s; y += -14 * Math.exp(-e * 7) * Math.max(0, Math.sin(e * 13)); const k = Math.exp(-e * 14); shx += 10 * k * Math.sin(e * 80); gl = Math.max(gl, 0.45 * Math.exp(-e * 7)); }
    let gsx = 1, gsy = 1, gr = 0, rotX = 0; const swapAt = 2.2;
    if (t >= 2.05 && t < 2.2) { const q = cl((t - 2.05) / 0.15); const qq = q * q; gy += 5 * qq; gsy = 1 - 0.88 * qq; gsx = 1 + 0.06 * qq; sy *= 1 - 0.14 * qq; sx *= 1 + 0.08 * qq; y += 6 * qq; }
    swap(t >= 2.2);
    if (t >= 2.2) {
      const e = t - 2.2, u = 1 - Math.pow(1 - cl(e / 0.07), 3);
      gsy = 0.12 + 0.88 * u + 0.38 * Math.exp(-e * 9) * Math.sin(cl((e - 0.05) / 0.45) * Math.PI * 2.5) * (e > 0.05 ? 1 : 0);
      gsx = 1 + 0.18 * Math.exp(-e * 10) * (e > 0.04 ? 1 : 0);
      gy += 5 * (1 - u) - 6 * Math.exp(-e * 10) * (e > 0.04 ? 1 : 0); gr = -7 * Math.exp(-e * 6) * Math.cos(e * 20) * (e > 0.04 ? 1 : 0);
      const hs2 = Math.exp(-e * 8) * Math.cos(cl(e / 0.5) * Math.PI * 2.5);
      sy *= 1 + 0.16 * hs2 * (e > 0.03 ? 1 : 0) + (e <= 0.03 ? -0.14 * (1 - e / 0.03) : 0);
      sx *= 1 - 0.09 * hs2 * (e > 0.03 ? 1 : 0) + (e <= 0.03 ? 0.08 * (1 - e / 0.03) : 0);
      y += (e <= 0.03 ? 6 * (1 - e / 0.03) : -8 * Math.exp(-e * 9)); rotX = -5 * Math.exp(-e * 6) * Math.cos(e * 20) * (e > 0.04 ? 1 : 0);
      const k = Math.exp(-e * 12); shx += 9 * k * Math.sin(e * 70); y += 4 * k * Math.cos(e * 60); gl = Math.max(gl, 0.5 * Math.exp(-e * 6));
    }
    const L = swapAt + 0.3;
    const soft = 0.35 * sm((t - 0.6) / 0.4), dip = 0.12 * Math.sin(cl((t - (swapAt - 0.45)) / 0.6) * Math.PI), up = 0.65 * sm((t - swapAt) / 0.8);
    const I = Math.max(0, soft - dip + up), J = cl((I - 0.35) / 0.65);
    const dt = Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
    phM += dt * (15 + 5 * J); phH += dt * (7 + 2 * J); phR += dt * 4.5;
    const l = 0.5 + 0.5 * Math.sin(phM), hb = Math.abs(Math.sin(phH));
    mo *= 1 + (0.28 * I) * l; mx = 1 + 0.06 * J * l; hop += -(8.5 * I) * hb; gy += -(2 + 3 * J) * hb * (I > 0 ? 1 : 0);
    shx += 1.6 * J * Math.sin(t * 41); rot = 6 * J * Math.sin(phR) + rotX; gl = Math.max(gl, 0.22 * J * hb);
    const br = Math.sin(t * 5) * 0.012;
    if (out >= 0) {
      const e = (now - out) / 1000; y += -90 * Math.sin(Math.min(e / 0.45, 1) * Math.PI / 2); zoom *= 1 + 0.15 * cl(e / 0.3);
      fade.style.opacity = cl((e - 0.3) / 0.35);
      if (e > 0.7 && !termino) { termino = true; vivo = false; alTerminar(); return; }
    }
    const ss = S * zoom;
    root.setAttribute('transform', `translate(${shx.toFixed(2)} ${(y + hop).toFixed(1)}) translate(0 ${R * ss}) rotate(${rot.toFixed(2)}) scale(${(ss * sx).toFixed(4)} ${(ss * sy * (1 + br)).toFixed(4)}) translate(0 ${-R})`);
    glow.style.opacity = gl.toFixed(3);
    m.setAttribute('transform', tf(mp[0], mp[1], 0, 0, 0, mx, mo));
    gg.setAttribute('transform', tf(gp[0], gp[1], 0, gy, gr, gsx, gsy));
    const ph = ((t % 3) / 0.5), x = ph < 1 ? -260 + ph * 520 : 999; sh1.setAttribute('transform', `translate(${x} 0)`);
    const p2 = (t - swapAt - 0.04) / 0.35; sh2.setAttribute('transform', `translate(${p2 > 0 && p2 < 1 ? -260 + p2 * 520 : 999} 0)`);
    const le = t - (swapAt + 0.05); const ls = le < 0 ? 0 : 1 - spring(le, 13, 6.5); const lb = t >= L ? Math.abs(Math.sin(t * 9)) : 0;
    logo.style.transform = `translate(-50%,${(-6 * lb).toFixed(1)}px) scale(${(Math.max(0, ls) * (1 + 0.03 * lb)).toFixed(3)}) rotate(${(le < 0 ? 0 : -6 * spring(le, 13, 6.5)).toFixed(2)}deg)`;
    tap.style.opacity = t < L + 0.35 ? 0 : (0.55 + 0.45 * Math.sin((t - L - 0.35) * 3.2));
    requestAnimationFrame(frame);
  }
  const go = () => { if (out < 0 && (performance.now() - t0) > 2600) out = performance.now(); };
  pantalla.onclick = go;
  pantalla.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
  requestAnimationFrame(frame);
  return { saltar() { vivo = false; if (!termino) { termino = true; alTerminar(); } } };
};
