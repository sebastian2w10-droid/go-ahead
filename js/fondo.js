// Fondo animado de toda la app (y de la bienvenida): los 7 mesh gradients de GOA-INTENTO que se transforman uno en otro.
// Ajustes elegidos: modo "Fondos que se transforman", pausa 1.0 s, transición 2.0 s,
// velocidad 2.2×, amplitud 2.0×, grano 9 (animado) y borde glass.
window.FondoAnimado = function (pantalla) {
  const S = { hold: 1.0, tr: 2.0, sp: 2.2, am: 2.0, gr: 0.09, ga: true };
  const P = { K: '#03195B', D: '#0B2CB1', N: '#0B2CB1', B: '#1951FC', L: '#3781FC', C: '#CBE9FD' };
  const F = [
    ['DKKKD', 'NDKDN', 'BNDNB', 'LBNBL', 'LLBLL'], // Prueba 1 · halo oscuro arriba
    ['KDNBL', 'DNBLC', 'NBLCL', 'BLCLB', 'LCLBN'], // Prueba 2 · diagonal
    ['KKDKK', 'DNNND', 'NLCLN', 'DNNND', 'KKDKK'], // Prueba 3 · banda de luz central
    ['DNNND', 'NBLBN', 'NLCLN', 'NBLBN', 'DNNND'], // Prueba 4 · foco central
    ['LCCCL', 'BLCLB', 'NBBBN', 'DDNDD', 'KKKKK'], // Prueba 7 · aurora arriba
    ['LBDBL', 'BDNDB', 'DNBND', 'BDNDB', 'LBDBL'], // Prueba 6 · esquinas
    ['KKKKK', 'DDNDD', 'NBBBN', 'BLCLB', 'LCCCL']  // Prueba 5 · aurora abajo
  ];
  const cv = document.createElement('canvas'); cv.className = 'bv-fondo'; cv.setAttribute('aria-hidden', 'true');
  const glass = document.createElement('div'); glass.className = 'bv-glass';
  pantalla.prepend(cv); pantalla.insertBefore(glass, pantalla.querySelector('.bv-fade'));
  const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) { cv.remove(); return; } // sin WebGL queda el degradado de estilos.css
  const vs = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0,1);}';
  const fs = `precision highp float;varying vec2 v;uniform sampler2D tx,tx2;uniform float t,amp,gA,gT,mx;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .55*n(p)+.3*n(p*2.1+3.7)+.15*n(p*4.3-1.9);}
void main(){
 vec2 u=v,p=u;
 p.x+=amp*(.055*sin(u.y*3.1+t*.9)+.03*sin(u.y*6.3-t*.65+u.x*2.));
 p.y+=amp*(.045*sin(u.x*2.6-t*.7)+.025*cos(u.x*5.2+t*.5+u.y*3.));
 p+=amp*.12*(vec2(fb(u*vec2(2.,1.4)+vec2(t*.13,-t*.05)),fb(u*vec2(2.,1.4)+vec2(5.2,1.3)+vec2(-t*.09,t*.11)))-.5);
 p=clamp(p,0.,1.)*4.;
 vec2 c=floor(min(p,vec2(3.999))),f=fract(p);
 if(p.x>=4.)f.x=1.;if(p.y>=4.)f.y=1.;
 f=f*f*(3.-2.*f);
 vec2 q=(c+f+.5)/5.;vec3 col=texture2D(tx,q).rgb;
 if(mx>0.){float w=fb(u*vec2(1.6,1.1)+vec2(t*.04,-t*.03));float e=w*.6;col=mix(col,texture2D(tx2,q).rgb,smoothstep(e,e+.4,mx));}
 vec2 gp=floor(gl_FragCoord.xy)+gT*vec2(113.,71.);
 float g=(h(gp)+h(gp+vec2(57.3,19.9)))*.5-.5;
 col=col*(1.-gA)+gA*(.5+g*1.9);
 gl_FragColor=vec4(col,1);}`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { cv.remove(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['t', 'amp', 'gA', 'gT', 'tx', 'tx2', 'mx'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const mk = () => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(w => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE)); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(w => gl.texParameteri(gl.TEXTURE_2D, w, gl.LINEAR)); return x; };
  const tex = mk(), tex2 = mk();
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const load = (tx, i) => { const d = new Uint8Array(75); F[i].forEach((row, y) => [...row].forEach((ch, x) => d.set(hex(P[ch]), (y * 5 + x) * 3))); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 5, 5, 0, gl.RGB, gl.UNSIGNED_BYTE, d); };
  let cur = 0; load(tex, 0); load(tex2, 1);
  const size = () => { const r = cv.getBoundingClientRect(), dp = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.width * dp) || 1; cv.height = Math.round(r.height * dp) || 1; gl.viewport(0, 0, cv.width, cv.height); };
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; // menos movimiento: se queda quieto
  const M = { k: 0, ph: 0, m: 0 };
  let t = 0, last = performance.now(), gt = 0;
  function frame(now) {
    if (!cv.isConnected) { ro.disconnect(); return; } // la bienvenida terminó
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!quieto) {
      t += dt * S.sp; if (S.ga) gt = Math.floor(now / 80) % 997;
      M.ph += dt; if (M.k === 0 && M.ph >= S.hold) { M.k = 1; M.ph = 0; }
      if (M.k === 1) { M.m = Math.min(1, M.ph / S.tr); if (M.m >= 1) { cur = (cur + 1) % F.length; load(tex, cur); load(tex2, (cur + 1) % F.length); M.k = 0; M.ph = 0; M.m = 0; } }
    }
    gl.uniform1f(U.mx, M.m);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex2); gl.uniform1i(U.tx2, 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.tx, 0);
    gl.uniform1f(U.t, t); gl.uniform1f(U.amp, S.am); gl.uniform1f(U.gA, S.gr); gl.uniform1f(U.gT, S.ga ? gt : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};

// Fondo de todas las pantallas
(function () { const capa = document.getElementById('fondo-app'); if (capa) window.FondoAnimado(capa); })();
