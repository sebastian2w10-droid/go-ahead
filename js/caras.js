// Motor de las caras de Go Ahead! (misma animación aprobada en la prueba del presupuesto)
// Uso: const c = new Cara(contenedor); c.set(porcentajeGastado)  o  c.estado('seria')
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const F = window.CARAS;
  let uid = 0;
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const box = (d, mid) => { const n = d.match(/-?\d+(\.\d+)?/g).map(Number); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); } return [(x0 + x1) / 2, mid ? (y0 + y1) / 2 : y0]; };
  const cl = v => Math.max(0, Math.min(1, v)), sm = v => { v = cl(v); return v * v * (3 - 2 * v); };
  const spring = (t, k, z) => Math.exp(-z * t) * Math.cos(k * t);
  const tf = (px, py, tx, ty, rot, sx, sy) => `translate(${(px + tx).toFixed(2)} ${(py + ty).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-px} ${-py})`;
  const R = 153.3, FUR = 4;
  const ESTADOS = { feliz: 1, seria: 2, molesta: 3, furiosa: 4 };
  const todas = new Set();

  function builder(svg) {
    const pre = 'cf' + (uid++) + '_';
    const defs = el('defs', {}, svg); let cid = 0;
    const clip = d => { const id = pre + (cid++); const c = el('clipPath', { id }, defs); el('path', { d }, c); return `url(#${id})`; };
    const P = (it, p) => { const g = it.clipd ? el('g', { 'clip-path': clip(it.clipd) }, p) : p; return el('path', { d: it.d, fill: it.f || 'none', stroke: it.s || null, 'stroke-width': it.s ? it.w : null, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g); };
    return { clip, P };
  }
  window.caraBuilder = builder; window.caraUtil = { el, box, cl, sm, spring, tf, R };

  class Cara {
    constructor(cont, opts = {}) {
      const svg = el('svg', { viewBox: '-330 -300 660 515', 'aria-hidden': 'true', class: 'cara-svg' }, cont);
      svg.style.overflow = 'visible';
      this.svg = svg; this.cont = cont;
      const { clip, P } = builder(svg);
      const root = el('g', {}, svg), body = el('g', {}, root);
      Object.assign(this, { root, body, sparks: [], gshadow: [], faces: [], loose: [], behind: [], shine: [], mouths: [], piv: [], glasses: [], gpiv: [] });
      F.forEach((f, i) => {
        const g = el('g', { display: 'none' }, body); this.faces.push(g);
        const bh = el('g', {}, g); f.behind.forEach(x => P(x, bh)); this.behind.push(bh);
        P({ d: f.cara.d, f: '#ffffff' }, g);
        const fc = el('g', { 'clip-path': clip(f.cara.d) }, g); let gs = null;
        f.faceclip.forEach((x, k) => { if (i === 3 && k === 1) { gs = el('g', {}, fc); P(x, gs); } else P(x, fc); }); this.gshadow.push(gs);
        if (i < 3) f.under.forEach(x => P(x, g));
        P({ d: f.cara.d, s: '#000000', w: f.cara.w }, g);
        if (i === 3) f.under.forEach(x => P(x, g));
        const m = el('g', {}, g); this.mouths.push(m); this.piv.push(box(f.boca.d));
        P(f.boca, m);
        const bi = el('g', { 'clip-path': clip(f.boca.d) }, m); (f.clips.boca || []).forEach(x => P(x, bi));
        if (f.boca.s && f.boca.f) P({ d: f.boca.d, s: '#000', w: f.boca.w }, m);
        f.mouthtop.forEach(x => P(x, m));
        f.sec.forEach(x => P(x, g));
        if (f.pelo) P({ d: f.pelo.d, f: f.pelo.f }, g);
        f.hairdet.forEach(x => P(x, g));
        if (f.hairclip.length) { const hc = el('g', { 'clip-path': clip(f.pelo.d) }, g); f.hairclip.forEach(x => P(x, hc)); }
        if (f.pelo) P({ d: f.pelo.d, s: '#000000', w: 4.5 }, g);
        const gg = el('g', {}, g); this.glasses.push(gg); this.gpiv.push(box(f.gafas.d, true));
        P(f.gafas, gg);
        const gi = el('g', { 'clip-path': clip(f.gafas.d) }, gg); const sp = [];
        (f.clips.gafas || []).forEach((x, k) => {
          const sparkle = (i === 2 && k >= 2) || (i === 3 && x.f === '#E8F4FF');
          if (sparkle) { const s = el('g', {}, gi); P(x, s); sp.push([s, box(x.d, true)]); } else P(x, gi);
        }); this.sparks.push(sp);
        if (f.gzona) { P(f.gzona, gi); const gz = el('g', { 'clip-path': clip(f.gzona.d) }, gi); f.gzclip.forEach(x => P(x, gz)); }
        this.shine.push(el('path', { d: 'M-14 -140L14 -140L44 140L16 140Z', fill: '#ffffff', opacity: .55 }, gi));
        const lg = el('g', {}, g); f.loose.forEach(gr => { const s = el('g', {}, lg); gr.forEach(x => P(x, s)); this.loose.push(s); });
      });
      this.cur = 0; this.target = 0; this.pct = 0; this.clock = Math.random() * 3; this.tr = null; this.furyHit = -9; this.flameT = -9;
      if (opts.estado) this.estado(opts.estado); else this.set(opts.pct || 0);
      todas.add(this);
    }
    show(s) { this.faces.forEach((g, i) => g.setAttribute('display', i === s - 1 ? 'inline' : 'none')); }
    set(p) { this.pct = +p || 0; this.target = this.pct < 60 ? 1 : this.pct < 80 ? 2 : this.pct < 100 ? 3 : 4; return this; }
    estado(n) { const t = ESTADOS[n] || 1; this.pct = [0, 0, 65, 85, 110][t]; this.target = t; return this; }
    destroy() { todas.delete(this); this.svg.remove(); }
    step() { if (this.tr || this.cur === this.target) return; const cur = this.cur, to = cur + (this.target > cur ? 1 : -1); this.tr = { from: cur, to, t: 0, swapped: false, dur: to === 0 ? 0.22 : (cur === 0 ? 0.9 : 0.36) }; }
    mouth(i, over, lag) {
      const clock = this.clock;
      let yell = 0; const [px, py] = this.piv[i]; let tx = 0, ty = 0, sx = 1, sy = 1, rot = 0; let gx = 0, gy = 0, gr = 0, gsx = 1, gsy = 1;
      if (i === 0) { const burst = sm((Math.sin(clock * 1.7) + 0.3) / 0.6), l = 0.5 + 0.5 * Math.sin(clock * 17); sy = 1 + 0.22 * burst * l; sx = 1 + 0.04 * burst; gy = -4 * Math.abs(Math.sin(clock * 4.4)); }
      else if (i === 1) { const c = clock % 4.2, k = sm(c / 0.25) * (1 - sm((c - 1.3) / 0.3)); tx = 5 * k; rot = -7 * k; sx = 1 - 0.12 * k; gy = 7 * k; gr = 2 * k; }
      else if (i === 2) { tx = 1.6 * Math.sin(clock * 31); sy = 1 - 0.08 * Math.abs(Math.sin(clock * 13)); gy = 4; gsy = 0.94; gsx = 1.02; gx = 0.9 * Math.sin(clock * 31 + 1); }
      else { const ph = clock * (9 + over * 7), y = 0.5 + 0.5 * Math.sin(ph); yell = y * y; sy = 1 + (0.14 + over * 0.2) * y; sx = 1 + 0.04 * Math.sin(ph); gy = -(3 + over * 3) * y; gx = (1 + over * 1.5) * Math.sin(clock * 61); gr = (0.8 + over) * Math.sin(clock * 43); }
      this.mouths[i].setAttribute('transform', tf(px, py, tx, ty, rot, sx, sy));
      const [qx, qy] = this.gpiv[i]; this.glasses[i].setAttribute('transform', tf(qx, qy, gx, gy + lag, gr, gsx, gsy));
      this.sparks[i].forEach(([s, [cx, cy]], k) => {
        let sc = 1, rt = 0, dx = 0, dy = 0;
        if (i === 2) { const c = (clock + k * 0.8) % 1.6, q = sm(c / 0.25) * (1 - sm((c - 0.35) / 0.35)); sc = 0.55 + 0.75 * q; rt = 45 * q; }
        else if (i === 3) { const ph = clock * (4 + over * 3) - k * 0.9; sc = 0.8 + 0.3 * (0.5 + 0.5 * Math.sin(ph)) + 0.35 * yell; dx = 0.8 * Math.sin(clock * 2.3 + k); dy = -1.2 * (0.5 + 0.5 * Math.sin(clock * 3.1 + k * 1.4)); }
        s.setAttribute('transform', tf(cx, cy, dx, dy, rt, sc, sc));
      });
      if (this.gshadow[i]) this.gshadow[i].setAttribute('transform', tf(qx, qy, gx, gy + lag, gr, 1, 1));
    }
    tick(dt) {
      this.clock += dt; this.step(); const clock = this.clock;
      let sx = 1, sy = 1, sc = 1; const tr = this.tr;
      if (tr) {
        tr.t += dt; const p = tr.t / tr.dur;
        if (tr.from === 0) { if (!tr.swapped) { this.show(tr.to); tr.swapped = true; } sc = Math.max(0, 1 - spring(tr.t, 14, 7)); if (tr.t >= tr.dur) { this.cur = tr.to; this.tr = null; } }
        else {
          if (tr.to === 0) { sc = 1 - p * p; }
          else {
            const strong = tr.to === FUR ? 1.6 : 1;
            if (p < 0.38) { const q = p / 0.38; sx = 1 + 0.12 * strong * q; sy = 1 - 0.16 * strong * q; }
            else { if (!tr.swapped) { this.show(tr.to); tr.swapped = true; if (tr.to === FUR) { this.furyHit = clock; this.flameT = clock; } } const s = spring((p - 0.38) * tr.dur, 22, 7) * strong; sx = 1 - 0.10 * s; sy = 1 + 0.14 * s; }
          }
          if (p >= 1) { this.cur = tr.to; if (this.cur === 0) this.show(0); this.tr = null; }
        }
      }
      const vis = this.tr && this.tr.swapped ? this.tr.to : this.cur, over = cl((this.pct - 100) / 30), fur = vis === FUR, happy = vis === 1;
      const w = fur ? 5.2 + over * 2 : happy ? 4.4 : 2.4, br = Math.sin(clock * w);
      const hop = happy ? -Math.abs(Math.sin(clock * 4.4)) * 5 : 0;
      let sig = 0; if (vis === 2) { const c = clock % 4.2; sig = sm(c / 0.35) * (1 - sm((c - 1.2) / 0.6)); }
      const by = 1 - 0.035 * sig + (fur ? 0.018 : happy ? 0.022 : 0.012) * br, bx = 1 - (fur ? 0.008 : happy ? 0.01 : 0.005) * br + 0.018 * sig;
      const amp = fur ? (0.8 + over * 2.2) + Math.exp(-(clock - this.furyHit) * 6) * 9 : 0;
      const grind = vis === 3;
      const shx = amp * Math.sin(clock * 47) + (grind ? 2.4 * Math.sin(clock * 31) : 0), shy = amp * 0.5 * Math.cos(clock * 53) + hop + (grind ? 1.6 * Math.abs(Math.sin(clock * 13)) : 0);
      this.root.setAttribute('transform', `translate(0 ${R}) scale(${(sx * sc).toFixed(4)} ${(sy * sc).toFixed(4)}) translate(0 ${-R})`);
      this.body.setAttribute('transform', `translate(${shx.toFixed(2)} ${(shy + R).toFixed(2)}) scale(${bx.toFixed(4)} ${by.toFixed(4)}) translate(0 ${-R})`);
      if (vis > 0) this.mouth(vis - 1, over, (sy - 1) * -70);
      const spd = fur ? 1.4 : 3.5, ph = (clock % spd) / (fur ? 0.35 : 0.6), x = ph < 1 ? -260 + ph * 520 : 999;
      this.shine.forEach(s => s.setAttribute('transform', `translate(${x.toFixed(1)} 0)`));
      const pl = 1 + (0.05 + over * 0.04) * Math.sin(clock * 9) + 0.03 * Math.sin(clock * 14.3);
      this.behind[3].setAttribute('transform', `translate(0 -150) scale(${(2 - pl).toFixed(3)} ${pl.toFixed(3)}) translate(0 150)`);
      const le = 1 - Math.pow(1 - cl((clock - this.flameT) / 0.45), 3);
      this.loose.forEach((g, k) => { const y = (1 - le) * 70 - 6 - 7 * Math.sin(clock * 2.6 + k * 1.7), xx = 2 * Math.sin(clock * 1.7 + k); g.setAttribute('transform', `translate(${xx.toFixed(2)} ${y.toFixed(2)})`); g.setAttribute('opacity', le.toFixed(2)); });
    }
  }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!document.hidden) todas.forEach(c => {
      if (!c.svg.isConnected) { todas.delete(c); return; }
      if (c.cont.offsetParent === null) return;
      c.tick(quieto.matches ? (c.tr || c.cur !== c.target ? 1 : 0) : dt);
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.Cara = Cara;
})();

// Cara con Gafas 2 riéndose sin parar, igual que la risa de la bienvenida.
window.CaraRisa = function (cont) {
  const { el, box, tf, R } = window.caraUtil;
  const f = window.CARAS[0], G = f.gafas2;
  const sv = el('svg', { viewBox: '-240 -250 480 430', 'aria-hidden': 'true', class: 'cara-svg' }, cont);
  sv.style.overflow = 'visible';
  const { clip, P } = window.caraBuilder(sv);
  const root = el('g', {}, sv), body = el('g', {}, root);
  P({ d: f.cara.d, f: '#ffffff' }, body);
  const fc = el('g', { 'clip-path': clip(f.cara.d) }, body); f.faceclip.forEach(x => P(x, fc));
  P({ d: f.cara.d, s: '#000', w: f.cara.w }, body);
  const m = el('g', {}, body); const mp = box(f.boca.d);
  P(f.boca, m); const bi = el('g', { 'clip-path': clip(f.boca.d) }, m); f.clips.boca.forEach(x => P(x, bi)); P({ d: f.boca.d, s: '#000', w: f.boca.w }, m); f.mouthtop.forEach(x => P(x, m));
  const hair = el('g', {}, body); f.hairdet.forEach(x => P(x, hair));
  const gg = el('g', {}, body); const gp = box(f.gafas.d, true);
  el('path', { d: G.forma.d, fill: '#000' }, gg);
  const a2 = el('g', { 'clip-path': clip(G.forma.d) }, gg); P(G.zona, a2); const z2 = el('g', { 'clip-path': clip(G.zona.d) }, a2); G.clip.forEach(x => P(x, z2));
  const sh = el('path', { d: 'M-14 -140L14 -140L44 140L16 140Z', fill: '#fff', opacity: .85, transform: 'translate(999 0)' }, a2);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0, last = performance.now(), phM = 0, phH = 0, phR = 0;
  function frame(now) {
    if (!sv.isConnected) return;
    const dt = quieto ? 0 : Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    phM += dt * 20; phH += dt * 9; phR += dt * 4.5;
    const l = 0.5 + 0.5 * Math.sin(phM), hb = Math.abs(Math.sin(phH));
    const mo = 1 + 0.28 * l, mx = 1 + 0.06 * l, hop = -8.5 * hb, gy = -5 * hb;
    const shx = 1.6 * Math.sin(t * 41), rot = 6 * Math.sin(phR), br = Math.sin(t * 5) * 0.012;
    root.setAttribute('transform', `translate(${shx.toFixed(2)} ${hop.toFixed(1)}) translate(0 ${R}) rotate(${rot.toFixed(2)}) scale(1 ${(1 + br).toFixed(4)}) translate(0 ${-R})`);
    m.setAttribute('transform', tf(mp[0], mp[1], 0, 0, 0, mx, mo));
    gg.setAttribute('transform', tf(gp[0], gp[1], 0, gy, 0, 1, 1));
    const ph = (t % 2.5) / 0.35; sh.setAttribute('transform', `translate(${ph < 1 ? -260 + ph * 520 : 999} 0)`);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};
