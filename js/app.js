// Go Ahead! — app de finanzas conectada a "Mis finanzas"
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('ga_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ga_' + k, JSON.stringify(v)); } catch (e) { } }
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = n => '$ ' + Math.round(n || 0).toLocaleString('es-CO');
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const pad = n => String(n).padStart(2, '0');
  const isoDe = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const deIso = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const hoyIso = () => isoDe(new Date());
  const sumaDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return isoDe(d); };
  const fechaLarga = s => { const d = deIso(s); return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; };
  const diasDelMes = (y, m) => new Date(y, m + 1, 0).getDate();
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  const IC = {
    volver: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    flecha: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    ok: c => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    mas2: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    casa: c => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z"/></svg>`,
    ajustes: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
    mas: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1951FC" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    billetera: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 15h2"/></svg>',
    vaso: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14l-1.5 16h-11z"/><path d="M9 9h6M10 13h4"/></svg>',
    hoja: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/></svg>',
    lista: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    cal: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    lapiz: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    duda: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/></svg>'
  };

  // ---------------- Datos ----------------
  const DEMO = () => {
    const h = hoyIso(), d = n => sumaDias(h, -n);
    return {
      demo: true, presupuesto: 80000, hoja: '',
      categorias: { ingresos: ['Mesada', 'Trabajo', 'Ventas', 'Bonos y regalos', 'Otros ingresos', 'Ahorros guardados'], gastos: ['Comida', 'Transporte', 'Universidad', 'Celular e internet', 'Ocio y salidas', 'Ropa', 'Salud', 'Suscripciones', 'Ahorro', 'Otros gastos'] },
      registro: [
        { fila: 5, fecha: d(6), tipo: 'Ingreso', categoria: 'Mesada', descripcion: 'Mesada', monto: 200000 },
        { fila: 6, fecha: d(5), tipo: 'Gasto', categoria: 'Transporte', descripcion: 'Recarga TransMilenio', monto: 20000 },
        { fila: 7, fecha: d(3), tipo: 'Gasto', categoria: 'Comida', descripcion: 'Almuerzo', monto: 12000 },
        { fila: 8, fecha: d(2), tipo: 'Gasto', categoria: 'Comida', descripcion: 'Empanada', monto: 3000 },
        { fila: 9, fecha: d(1), tipo: 'Gasto', categoria: 'Comida', descripcion: 'Gaseosa', monto: 3500 },
        { fila: 10, fecha: h, tipo: 'Gasto', categoria: 'Comida', descripcion: 'Galletas', monto: 2500 }
      ],
      metas: [{ fila: 5, nombre: 'Regalos de Navidad', necesito: 1000000, llevo: 80000, fecha: sumaDias(h, 10) }],
      regalo: [{ fecha: d(40), mov: 'Entró', descripcion: 'Regalo de cumpleaños', monto: 220000 }],
      fijos: []
    };
  };
  let cfg = LS.get('cfg', { url: '', pin: '' });
  let datos = LS.get('datos', null) || (cfg.url ? null : DEMO());
  let cola = LS.get('cola', []);
  let red = { cargando: false, error: '', ultima: LS.get('ultima', 0) };
  const conectado = () => !!(cfg.url && cfg.pin);
  const RACHA_3 = LS.get('racha3Desde', null) || (() => { const h = hoyIso(); LS.set('racha3Desde', h); return h; })();

  async function api(accion, extra = {}) {
    const r = await fetch(cfg.url, { method: 'POST', body: JSON.stringify(Object.assign({}, extra, { accion, pin: cfg.pin })), redirect: 'follow' });
    if (!r.ok) throw new Error('El puente respondió ' + r.status);
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'Error del puente');
    return j;
  }
  function guardarLocal() { LS.set('datos', datos); LS.set('cola', cola); }

  async function sincronizar(silencioso) {
    if (!conectado()) return;
    if (red.cargando) return;
    red.cargando = true; red.error = '';
    try {
      while (cola.length) {
        const op = cola[0];
        try { await api(op.accion, op.datos); }
        catch (e) {
          if (/PIN|cambió|desconocida|No encuentro/.test(e.message)) { cola.shift(); toast(e.message); } else throw e;
          continue;
        }
        cola.shift(); LS.set('cola', cola);
      }
      const j = await api('datos');
      delete j.ok; datos = j; red.ultima = Date.now(); LS.set('ultima', red.ultima);
      aplicarCola(); guardarLocal();
    } catch (e) {
      red.error = navigator.onLine ? e.message : 'Sin internet: lo anotado se sube cuando vuelva la señal.';
      if (!silencioso) toast(red.error);
    } finally { red.cargando = false; render(); }
  }
  // lo que aún no llega a la hoja se muestra igual
  function aplicarCola() {
    cola.forEach(op => aplicarOp(op, true));
  }
  function aplicarOp(op, pendiente) {
    const q = op.datos;
    if (op.accion === 'anotar') datos.registro.push({ fila: null, pend: pendiente, fecha: q.fecha, tipo: q.tipo, categoria: q.categoria, descripcion: q.descripcion, monto: +q.monto });
    if (op.accion === 'editar') { const r = datos.registro.find(x => x.fila === q.fila); if (r) Object.assign(r, { fecha: q.fecha, tipo: q.tipo, categoria: q.categoria, descripcion: q.descripcion, monto: +q.monto, pend: pendiente }); }
    if (op.accion === 'borrar') datos.registro = datos.registro.filter(x => x.fila !== q.fila);
    if (op.accion === 'presupuesto') datos.presupuesto = +q.valor;
    if (op.accion === 'meta_guardar') { const m = datos.metas.find(x => x.fila === q.fila); if (m) m.llevo += +q.monto; datos.registro.push({ fila: null, pend: pendiente, fecha: q.fecha, tipo: 'Gasto', categoria: 'Ahorro', descripcion: 'Meta: ' + q.nombre, monto: +q.monto }); }
    if (op.accion === 'regalo') datos.regalo.push({ fecha: q.fecha, mov: q.mov, descripcion: q.descripcion, monto: +q.monto });
    if (op.accion === 'fijo_guardar') { const i = datos.fijos.findIndex(x => x.fila && x.fila === q.fila); const f = { fila: q.fila || null, nombre: q.nombre, categoria: q.categoria, monto: +q.monto, dia: +q.dia, activo: q.activo !== false }; if (i >= 0) datos.fijos[i] = f; else datos.fijos.push(f); }
    if (op.accion === 'fijo_borrar') datos.fijos = datos.fijos.filter(x => x.fila !== q.fila);
  }
  function hacer(accion, q) {
    const op = { accion, datos: Object.assign({ uid: uid() }, q) };
    if (!conectado()) { aplicarOp(op, false); if (datos.demo) { datos.registro.forEach((r, i) => { if (!r.fila) r.fila = 1000 + i; }); } guardarLocal(); return; }
    aplicarOp(op, true); cola.push(op); guardarLocal(); sincronizar(true);
  }

  // ---------------- Cálculos ----------------
  const esGasto = r => r.tipo === 'Gasto' && r.categoria !== 'Ahorro';
  function calc() {
    const h = hoyIso(), hd = deIso(h), Y = hd.getFullYear(), M = hd.getMonth(), mes = h.slice(0, 7);
    const dm = diasDelMes(Y, M), dia = hd.getDate();
    const reg = datos.registro;
    const pres = datos.presupuesto || 0;
    const gastoDia = {}; reg.forEach(r => { if (esGasto(r)) gastoDia[r.fecha] = (gastoDia[r.fecha] || 0) + r.monto; });
    const delMes = reg.filter(r => r.fecha.slice(0, 7) === mes);
    const gastadoMes = delMes.filter(esGasto).reduce((a, r) => a + r.monto, 0);
    const entroMes = delMes.filter(r => r.tipo === 'Ingreso').reduce((a, r) => a + r.monto, 0);
    const gastadoHoy = gastoDia[h] || 0;
    const antesHoy = gastadoMes - gastadoHoy;
    const limiteHoy = Math.max(0, (pres - antesHoy) / (dm - dia + 1));
    const saldo = reg.reduce((a, r) => a + (r.tipo === 'Ingreso' ? r.monto : -r.monto), 0);
    const regalo = (datos.regalo || []).reduce((a, r) => a + (r.mov === 'Entró' ? r.monto : -r.monto), 0);
    const pct = pres > 0 ? gastadoMes / pres * 100 : 0;
    // racha: un día cumple si no pasó el presupuesto diario (presupuesto del mes / días del mes)
    const fechas = reg.map(r => r.fecha).sort();
    const inicio = fechas[0] || h;
    const cumpleFin = f => { const d = deIso(f); const lim = pres / diasDelMes(d.getFullYear(), d.getMonth()); return (gastoDia[f] || 0) <= lim; };
    // desde RACHA_3 el día cuenta solo si también cumplo en Universidad y Objetivos (los días de antes siguen con la regla de plata)
    const cumple = f => { if (!cumpleFin(f)) return false; if (f < RACHA_3) return true; const k = X.cumpleDia(f); return k.uni && k.obj; };
    const estadoDia = f => f > h ? 'off' : f < inicio ? 'off' : f === h ? 'hoy' : (cumple(f) ? 'ok' : 'no');
    let racha = 0; for (let f = sumaDias(h, -1); f >= inicio; f = sumaDias(f, -1)) { if (cumple(f)) racha++; else break; }
    const rachaHoy = cumple(h) ? racha + 1 : racha;
    let mejor = 0, run = 0; for (let f = inicio; f <= h; f = sumaDias(f, 1)) { if (cumple(f)) { run++; mejor = Math.max(mejor, run); } else run = 0; }
    const rachaRota = racha === 0 && inicio < h && !cumple(sumaDias(h, -1));
    // gastos hormiga: 3 o más gastos pequeños de la misma categoría en 7 días
    const hace7 = sumaDias(h, -6), peq = {};
    reg.filter(r => esGasto(r) && r.fecha >= hace7 && r.monto <= 10000 && !/\(fijo\)$/.test(r.descripcion || '')).forEach(r => { const p = peq[r.categoria] || (peq[r.categoria] = { n: 0, t: 0 }); p.n++; p.t += r.monto; });
    const hormiga = Object.entries(peq).filter(([, v]) => v.n >= 3).sort((a, b) => b[1].t - a[1].t)[0];
    // resumen semanal (lunes a domingo)
    const lun = sumaDias(h, -((hd.getDay() + 6) % 7));
    const sumaEntre = (a, b) => Object.entries(gastoDia).filter(([f]) => f >= a && f <= b).reduce((s, [, v]) => s + v, 0);
    const semPasada = sumaEntre(sumaDias(lun, -7), sumaDias(lun, -1)), semAntes = sumaEntre(sumaDias(lun, -14), sumaDias(lun, -8));
    const semanaActual = Array.from({ length: 7 }, (_, i) => { const f = sumaDias(lun, i); return { f, e: estadoDia(f) }; });
    // reto sin gastar
    const reto = LS.get('reto', null);
    let retoDias = 0, retoRoto = false;
    if (reto) { for (let f = reto.inicio; f <= h; f = sumaDias(f, 1)) { const g = reg.filter(r => esGasto(r) && r.fecha === f && !/\(fijo\)$/.test(r.descripcion || '')).length; if (g) { retoRoto = true; break; } if (f < h) retoDias++; } }
    return { h, mes, dm, dia, pres, gastadoMes, entroMes, gastadoHoy, limiteHoy, quedaHoy: limiteHoy - gastadoHoy, saldo, regalo, pct, racha, rachaHoy, mejor, rachaRota, estadoDia, inicio, hormiga, semPasada, semAntes, lun, semanaActual, reto, retoDias, retoRoto, gastoDia };
  }
  const estadoDePct = p => p < 60 ? 'feliz' : p < 80 ? 'seria' : p < 100 ? 'molesta' : 'furiosa';

  // ---------------- UI comunes ----------------
  function toast(t) { const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), 2600); }
  // Cara según el precio (rangos fijos): feliz hasta $2.000, seria hasta $8.000,
  // molesta hasta $15.000 y furiosa de ahí en adelante.
  // Si el precio pasa la plata que de verdad tengo (saldo), furiosa al máximo.
  function caraPorPrecio(cara, v, quedaHoy, quedaMes, p, saldo) {
    if (v > saldo) cara.set(Math.max(130, p));
    else if (v <= 2000) cara.estado('feliz');
    else if (v <= 8000) cara.estado('seria');
    else if (v <= 15000) cara.estado('molesta');
    else cara.estado('furiosa');
  }
  function caraEn(sel, opts) { const c = $(sel); if (!c) return null; return new window.Cara(c, opts); }
  const top = (titulo, sub) => `<div class="top"><button class="volver box" data-ir="back" aria-label="Volver">${IC.volver}</button><div class="tit"><h1>${titulo}</h1><span class="lbl" style="font-weight:600">${sub}</span></div></div>`;
  const barra = activo => `<nav class="barra box"><button class="nav" data-ir="anotar" aria-label="Anotar algo">${IC.mas2}</button><button class="nav casa ${activo ? 'on' : ''}" data-ir="inicio" aria-label="Inicio">${IC.casa(activo ? '#1951FC' : '#fff')}</button><button class="nav" data-ir="ajustes" aria-label="Ajustes">${IC.ajustes}</button></nav>`;
  const redTxt = () => cola.length ? `<div class="estado-red">${cola.length} ${cola.length === 1 ? 'cosa pendiente' : 'cosas pendientes'} por subir a la hoja</div>` : (datos && datos.demo ? `<div class="estado-red">Modo prueba: conecta tu hoja en Ajustes</div>` : '');

  function pedir({ titulo, campos, boton, borrar }) {
    return new Promise(res => {
      const v = document.createElement('div'); v.className = 'velo';
      v.innerHTML = `<form class="hoja" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><h2>${esc(titulo)}</h2>${campos.map(c => c.type === 'select'
        ? `<label class="lbl">${esc(c.label)}</label><div class="campo box"><select name="${c.name}">${c.opciones.map(o => `<option ${o === c.value ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`
        : `<label class="lbl" for="p_${c.name}">${esc(c.label)}</label><div class="campo box"><input id="p_${c.name}" name="${c.name}" type="${c.type === 'plata' ? 'text' : (c.type || 'text')}" ${c.type === 'number' ? 'inputmode="numeric" min="0"' : ''}${c.type === 'plata' ? ' inputmode="numeric" autocomplete="off" data-plata' : ''} value="${esc(c.type === 'plata' ? (c.value ? plata(c.value) : '') : (c.value ?? ''))}" placeholder="${esc(c.type === 'plata' ? (c.ph ? plata(c.ph) : '$ 0') : (c.ph || ''))}" ${c.req === false ? '' : 'required'}></div>`).join('')}
        <button class="btn" type="submit">${esc(boton)}</button>${borrar ? '<button type="button" class="btn-borrar" data-b>Borrar</button>' : ''}<button type="button" class="btn-borrar" style="color:#CBE9FD" data-c>Cancelar</button></form>`;
      document.body.appendChild(v);
      const f = v.querySelector('form'); const fin = r => { v.remove(); res(r); };
      // montos con $ y puntos de miles mientras escribo
      f.querySelectorAll('[data-plata]').forEach(i => i.addEventListener('input', () => { const n = +i.value.replace(/\D/g, '') || 0; i.value = n ? plata(n) : ''; }));
      f.onsubmit = e => { e.preventDefault(); const r = Object.fromEntries(new FormData(f)); f.querySelectorAll('[data-plata]').forEach(i => { r[i.name] = i.value.replace(/\D/g, ''); }); fin(r); };
      v.querySelector('[data-c]').onclick = () => fin(null);
      if (borrar) v.querySelector('[data-b]').onclick = () => fin('borrar');
      v.onclick = e => { if (e.target === v) fin(null); };
      setTimeout(() => { const i = f.querySelector('input'); if (i) i.focus(); }, 50);
    });
  }

  // ---------------- Pantallas ----------------
  const P = {};

  P.cargando = () => `<div class="pantalla"><div class="centro"><div class="cara" id="cC" style="width:180px"></div><h2>Abriendo mi hoja…</h2><p>Un momento</p></div></div>`;
  P.cargando.despues = () => caraEn('#cC', { estado: 'feliz' });

  P.error = () => `<div class="pantalla"><div class="centro"><div class="cara" id="cE" style="width:180px"></div><h2>No pude abrir mi hoja</h2><p>${esc(red.error)}</p><button class="btn2" data-acc="reintentar">Intentar otra vez</button><button class="btn2" data-ir="ajustes">Revisar conexión</button></div></div>`;
  P.error.despues = () => caraEn('#cE', { estado: 'seria' });

  P.inicio = () => {
    const c = calc();
    const est = estadoDePct(c.pct);
    const frase = { feliz: '¡Hoy es un buen día!', seria: 'Ojo con la plata', molesta: 'Ya casi no queda', furiosa: '¡Me pasé del presupuesto!' }[est];
    const nom = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const dias = c.semanaActual.map((d, i) => `<div class="dia"><div class="dot ${d.e}">${d.e === 'ok' ? IC.ok('#1951FC') : d.e === 'no' ? IC.x : d.e === 'hoy' ? IC.ok('#fff') : ''}</div>${d.e === 'hoy' ? `<span style="color:#fff">${nom[i]}</span>` : nom[i]}</div>`).join('');
    return `<div class="pantalla">
      <div class="saludo"><div class="cara" id="cI" style="width:72px"></div><div><h1>${frase}</h1><span class="lbl" style="font-weight:600">${fechaLarga(c.h)}</span></div></div>
      <button class="semana box" data-ir="racha" style="color:#fff"><div class="dias">${dias}</div><span class="u" style="font-weight:800;font-size:20px;letter-spacing:.5px">¡RACHA!${c.rachaHoy ? ' ' + c.rachaHoy + (c.rachaHoy === 1 ? ' día' : ' días') : ''}</span></button>
      <div class="dios"><span>Siempre<br>con Dios</span><div class="dios-cara" id="cDios"></div></div>
      <button class="anotar-rapido" data-ir="anotar"><span>${IC.mas}</span>Anotar un gasto</button>
      <button class="card box" data-ir="universidad"><h2>Universidad<small>${esc(X.resumen().uni)}</small></h2>${IC.flecha}</button>
      <button class="card box" data-ir="finanzas"><h2>¡Finanzas!<small>${plata(c.saldo)} · hoy puedo gastar ${plata(Math.max(0, c.quedaHoy))}</small></h2>${IC.flecha}</button>
      <button class="card box" data-ir="objetivos"><h2>Objetivos<small>${esc(X.resumen().obj)}</small></h2>${IC.flecha}</button>
      ${redTxt()}
      ${barra(true)}</div>`;
  };
  P.inicio.despues = () => { const c = calc(); caraEn('#cI', { pct: c.pct }); if ($('#cDios')) window.CaraRisa($('#cDios')); };

  P.finanzas = () => {
    const c = calc();
    const meta = (datos.metas || []).find(m => m.llevo < m.necesito) || (datos.metas || [])[0];
    const avisos = [];
    const sem = LS.get('semanaVista', '');
    if (c.hormiga && LS.get('hormigaVista', '') !== c.h + c.hormiga[0]) avisos.push({ id: 'hormiga', cara: 'seria', t: `Gastos hormiga en ${c.hormiga[0]}`, s: `${c.hormiga[1].n} gastos pequeños esta semana: ${plata(c.hormiga[1].t)}` });
    if (sem !== c.lun && (c.semPasada || c.semAntes)) {
      const mejor = c.semPasada <= c.semAntes;
      avisos.push({ id: 'semana', cara: mejor ? 'feliz' : 'molesta', t: `Mi semana pasada: ${plata(c.semPasada)}`, s: c.semAntes ? (mejor ? `${plata(c.semAntes - c.semPasada)} menos que la anterior` : `${plata(c.semPasada - c.semAntes)} más que la anterior`) : 'Así va mi semana' });
    }
    if (c.pct >= 100) avisos.unshift({ id: 'pasado', fijo: true, cara: 'furiosa', t: '¡Me pasé del presupuesto!', s: `Gasté ${plata(c.gastadoMes - c.pres)} de más este mes` });
    else if (c.pct >= 80) avisos.unshift({ id: 'casi', fijo: true, cara: 'molesta', t: 'Ya voy en ' + Math.round(c.pct) + ' %', s: `Me quedan ${plata(c.pres - c.gastadoMes)} para el mes` });
    vista.avisos = avisos;
    return `<div class="pantalla">
      <div style="display:flex;align-items:center;gap:12px"><button class="volver box" data-ir="back" aria-label="Volver">${IC.volver}</button>
        <div class="cara" id="cF" style="width:70px"></div>
        <div class="tengo box"><span class="lbl">Esto es lo que tengo</span><b>${plata(c.saldo)}</b>${c.regalo ? `<i>+ ${plata(c.regalo)} de regalo aparte</i>` : ''}</div></div>
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><h1 class="u" style="margin:0;font-weight:800;font-size:22px">¿Qué hago hoy?</h1><span class="lbl" style="font-weight:600;white-space:nowrap">${fechaLarga(c.h)}</span></div>
      <div class="fila2">
        <button class="mini box" data-ir="permitir" style="color:#fff;text-align:left;cursor:pointer">${IC.billetera}<span class="lbl" style="font-size:14px">Presupuesto de hoy</span><b>${plata(Math.max(0, c.quedaHoy))}</b><small>${c.quedaHoy < 0 ? 'Hoy me pasé ' + plata(-c.quedaHoy) : 'de ' + plata(c.limiteHoy) + ' para hoy'}</small><div class="barra-p"><div style="width:${c.limiteHoy ? Math.min(100, Math.max(0, c.quedaHoy / c.limiteHoy * 100)) : 0}%"></div></div></button>
        <button class="mini box" data-ir="movimientos" style="color:#fff;text-align:left;cursor:pointer">${IC.vaso}<span class="lbl" style="font-size:14px">Me gasté</span><b>${plata(c.gastadoMes)}</b><small>${Math.round(c.pct)} % de ${plata(c.pres)}</small><div class="barra-p"><div style="width:${Math.min(100, c.pct)}%"></div></div></button>
      </div>
      ${avisos.map((a, i) => `<div class="aviso box"><div class="cara" id="cA${i}"></div><p>${esc(a.t)}<span>${esc(a.s)}</span></p>${a.fijo ? '' : `<button class="x" data-cerrar="${a.id}" aria-label="Cerrar aviso">×</button>`}</div>`).join('')}
      ${meta ? `<button class="meta-card box" data-ir="meta" style="text-align:left"><span class="u" style="font-weight:800;font-size:19px">¡Lo voy a lograr!</span><span class="lbl" style="font-weight:600">${esc(meta.nombre)}</span><span class="u" style="font-weight:700;font-size:18px">${plata(meta.llevo)}</span><div class="barra-p" style="height:8px"><div style="width:${meta.necesito ? Math.min(100, meta.llevo / meta.necesito * 100) : 0}%;background:#fff"></div></div><span class="lbl" style="font-weight:600">de ${plata(meta.necesito)}</span><span class="pj-rie" aria-hidden="true"><span class="pj-mueve"><img src="assets/personaje_gafas2.png" alt=""><span class="pj-brillo"></span></span></span></button>` : ''}
      <div class="mas"><button class="btn-mas" data-ir="anotar" aria-label="Anotar algo">${IC.mas}</button><span class="u" style="font-weight:700;font-size:15px">Anotar algo</span></div>
      <div class="lista box">
        <button class="item" data-ir="permitir">${IC.duda}<div class="t"><b>¿Me lo puedo permitir?</b><span>Mira cómo quedaría antes de comprar</span></div>${IC.flecha}</button>
        <button class="item" data-ir="movimientos">${IC.lista}<div class="t"><b>Mis movimientos</b><span>Ver, editar o borrar</span></div>${IC.flecha}</button>
        <button class="item" data-ir="excel">${IC.hoja}<div class="t"><b>Opciones de Excel</b><span>${conectado() ? 'Mis finanzas' : 'Sin conectar'}</span></div>${IC.flecha}</button>
      </div>
      ${redTxt()}
      ${barra(false)}</div>`;
  };
  P.finanzas.despues = () => {
    caraEn('#cF', { pct: calc().pct });
    (vista.avisos || []).forEach((a, i) => caraEn('#cA' + i, { estado: a.cara }));
  };

  // estado de la pantalla anotar
  let form = null;
  function nuevoForm(r) {
    form = r ? { fila: r.fila, antes: { fecha: r.fecha, monto: r.monto }, tipo: r.tipo, categoria: r.categoria, descripcion: r.descripcion || '', monto: r.monto, fecha: r.fecha, regalo: false }
      : { tipo: 'Gasto', categoria: '', descripcion: '', monto: '', fecha: hoyIso(), regalo: false };
  }
  P.anotar = () => {
    if (!form) nuevoForm();
    const ed = !!form.fila;
    const cats = form.tipo === 'Gasto' ? datos.categorias.gastos : datos.categorias.ingresos;
    if (!form.categoria || !cats.includes(form.categoria)) form.categoria = form.regalo ? '' : cats[0];
    return `<div class="pantalla">${top(ed ? 'Editar' : 'Anotar algo', '¿Qué pasó con mi plata?')}
      <div class="seg box" style="grid-template-columns:1fr 1fr" role="tablist"><button role="tab" class="${form.tipo === 'Gasto' ? 'on' : ''}" data-tipo="Gasto" aria-selected="${form.tipo === 'Gasto'}">Me gasté</button><button role="tab" class="${form.tipo === 'Ingreso' ? 'on' : ''}" data-tipo="Ingreso" aria-selected="${form.tipo === 'Ingreso'}">Me entró</button></div>
      <div class="cuanto box"><label class="lbl" for="monto">¿Cuánto fue?</label><input id="monto" inputmode="numeric" autocomplete="off" placeholder="$ 0" value="${form.monto ? plata(form.monto) : ''}"><span class="prevtxt" id="prevtxt"></span>${form.tipo === 'Gasto' && !form.regalo ? '<div class="prev cara" id="cP"></div>' : ''}</div>
      ${ed ? '' : `<button class="interruptor ${form.regalo ? 'on' : ''}" data-regalo style="background:none;border:0;padding:0;text-align:left;color:#fff"><span class="sw"></span><span class="t"><b style="white-space:normal">${form.tipo === 'Gasto' ? 'Lo pagué con plata de regalo' : 'Es plata de regalo (aparte)'}</b><span>Va a la pestaña Dinero de regalo y no toca mi presupuesto</span></span></button>`}
      ${form.regalo ? '' : `<span class="sec">${form.tipo === 'Gasto' ? '¿En qué?' : '¿De dónde?'}</span><div class="chips">${cats.map(k => `<button class="chip ${k === form.categoria ? 'on' : ''}" data-cat="${esc(k)}">${esc(k)}</button>`).join('')}</div>`}
      <span class="sec">Nota</span>
      <div class="campo box"><input id="nota" placeholder="Escribe algo para acordarte…" value="${esc(form.descripcion)}" maxlength="120" aria-label="Nota"></div>
      <div class="campo box">${IC.cal}<input id="fecha" type="date" value="${form.fecha}" max="${hoyIso()}" aria-label="Fecha"></div>
      <div class="guardar"><img src="assets/personaje_gafas2.png" alt=""><button class="btn" data-acc="guardar">${ed ? 'Guardar cambios' : '¡Listo, anotado!'}</button></div>
      ${ed ? '<button class="btn-borrar" data-acc="borrar">Borrar este movimiento</button>' : ''}</div>`;
  };
  P.anotar.despues = () => {
    const inp = $('#monto'), prev = $('#prevtxt');
    const cP = $('#cP') ? new window.Cara($('#cP'), { pct: calc().pct }) : null;
    const leer = () => +String(inp.value).replace(/\D/g, '') || 0;
    const actualizar = () => {
      const v = leer(); form.monto = v || '';
      if (cP) {
        const c = calc(); const base = c.gastadoMes - (form.fila && form.antes && form.antes.fecha.slice(0, 7) === c.mes && form.tipo === 'Gasto' ? form.antes.monto : 0);
        const cuenta = form.fecha.slice(0, 7) === c.mes && form.categoria !== 'Ahorro';
        const p = c.pres ? (base + (cuenta ? v : 0)) / c.pres * 100 : 0;
        const saldo = c.saldo + (form.fila && form.antes && form.tipo === 'Gasto' ? form.antes.monto : 0);
        if (v && cuenta) caraPorPrecio(cP, v, c.quedaHoy + (form.fila && form.antes && form.antes.fecha === c.h && form.tipo === 'Gasto' ? form.antes.monto : 0), c.pres - base, p, saldo);
        else if (v > saldo) cP.set(Math.max(130, p));
        else cP.set(p);
        prev.textContent = !v ? '' : v > saldo ? `No tengo esa plata: me faltan ${plata(v - Math.max(0, saldo))}` : `Quedaría en ${Math.round(p)} % del presupuesto`;
      }
    };
    inp.addEventListener('input', () => { const v = leer(); inp.value = v ? plata(v) : ''; actualizar(); });
    $('#nota').addEventListener('input', e => form.descripcion = e.target.value);
    $('#fecha').addEventListener('change', e => { form.fecha = e.target.value || hoyIso(); actualizar(); });
    actualizar();
    if (!form.fila) setTimeout(() => inp.focus(), 300);
  };

  P.movimientos = () => {
    const c = calc();
    const mes = vista.mes || c.mes; const filtro = vista.filtro || 'Todo';
    const [Y, M] = mes.split('-').map(Number);
    let regs = datos.registro.filter(r => r.fecha.slice(0, 7) === mes);
    const entro = regs.filter(r => r.tipo === 'Ingreso').reduce((a, r) => a + r.monto, 0), gasto = regs.filter(r => r.tipo === 'Gasto').reduce((a, r) => a + r.monto, 0);
    if (filtro === 'Me gasté') regs = regs.filter(r => r.tipo === 'Gasto'); if (filtro === 'Me entró') regs = regs.filter(r => r.tipo === 'Ingreso');
    regs = regs.map((r, i) => Object.assign({ i: datos.registro.indexOf(r) }, r)).sort((a, b) => b.fecha.localeCompare(a.fecha) || (b.fila || 1e9) - (a.fila || 1e9));
    const grupos = {}; regs.forEach(r => (grupos[r.fecha] = grupos[r.fecha] || []).push(r));
    const nombre = f => f === c.h ? 'Hoy' : f === sumaDias(c.h, -1) ? 'Ayer' : fechaLarga(f);
    const prev = isoDe(new Date(Y, M - 2, 1)).slice(0, 7), next = isoDe(new Date(Y, M, 1)).slice(0, 7);
    const vacio = !datos.registro.some(r => r.fecha.slice(0, 7) === mes);
    return `<div class="pantalla">${top('Mis movimientos', '¿En qué se me fue la plata?')}
      <div style="display:flex;align-items:center;justify-content:space-between"><button class="btn2" data-mes="${prev}" aria-label="Mes anterior">‹</button><span class="u" style="font-weight:700;text-transform:capitalize">${MESES[M - 1]} ${Y}</span><button class="btn2" data-mes="${next}" ${next > c.mes ? 'disabled style="opacity:.3"' : ''} aria-label="Mes siguiente">›</button></div>
      ${vacio ? `<div class="centro"><div class="cara" id="cV" style="width:180px"></div><h2>${mes === c.mes ? 'Aún no he anotado nada este mes' : 'Nada anotado este mes'}</h2><p>Cuando gaste o me entre plata, lo anoto aquí y queda en mi Excel.</p><button class="btn2" data-ir="anotar" style="background:#fff;color:#1951FC">+ Anotar algo</button></div>` : `
      <div class="seg box" style="grid-template-columns:1fr 1fr 1fr">${['Todo', 'Me gasté', 'Me entró'].map(f => `<button class="${f === filtro ? 'on' : ''}" data-filtro="${f}" style="font-size:13px">${f}</button>`).join('')}</div>
      <div class="fila2"><div class="box" style="border-radius:22px;padding:14px;display:flex;flex-direction:column;gap:4px"><span class="lbl">Me entró este mes</span><span class="u" style="font-weight:700;font-size:17px;color:#9EF0C0">${plata(entro)}</span></div><div class="box" style="border-radius:22px;padding:14px;display:flex;flex-direction:column;gap:4px"><span class="lbl">Me gasté este mes</span><span class="u" style="font-weight:700;font-size:17px">${plata(gasto)}</span></div></div>
      ${Object.keys(grupos).map(f => `<h2 class="sec">${nombre(f)}</h2><div class="lista box">${grupos[f].map(r => `<button class="item" ${r.pend ? 'disabled' : `data-editar="${r.i}"`}><div class="t"><b>${esc(r.descripcion || r.categoria)}</b><span>${esc(r.categoria)}${r.pend ? ' · <span class="pend">por subir</span>' : ''}</span></div><span class="monto ${r.tipo === 'Ingreso' ? 'in' : ''}">${r.tipo === 'Ingreso' ? '+' : '−'} ${plata(r.monto)}</span></button>`).join('')}</div>`).join('')}`}
      ${barra(false)}</div>`;
  };
  P.movimientos.despues = () => caraEn('#cV', { estado: 'seria' });

  P.meta = () => {
    const metas = datos.metas || [];
    if (!metas.length) return `<div class="pantalla">${top('¡Lo voy a lograr!', 'Mis metas')}<div class="centro"><div class="cara" id="cM" style="width:160px"></div><h2>Aún no tengo una meta</h2><p>La agrego en mi hoja, en la pestaña Metas de ahorro.</p></div></div>`;
    const m = metas[vista.meta || 0] || metas[0];
    const av = m.necesito ? Math.min(100, Math.round(m.llevo / m.necesito * 100)) : 0;
    const hist = datos.registro.filter(r => r.categoria === 'Ahorro' && r.descripcion === 'Meta: ' + m.nombre).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 8);
    return `<div class="pantalla">${top('¡Lo voy a lograr!', esc(m.nombre))}
      ${metas.length > 1 ? `<div class="chips">${metas.map((x, i) => `<button class="chip ${x === m ? 'on' : ''}" data-meta="${i}">${esc(x.nombre)}</button>`).join('')}</div>` : ''}
      <div class="box" style="position:relative;border-radius:26px;padding:22px 18px;display:flex;flex-direction:column;align-items:center;gap:10px">
        <div class="anillo" style="background:conic-gradient(#fff 0 ${av}%,rgba(255,255,255,.15) ${av}% 100%)"><div><span class="u" style="font-weight:800;font-size:28px">${av}%</span><span class="lbl" style="font-size:11px">ya llevo</span></div></div>
        <div class="fila2" style="width:100%;margin-top:6px"><div style="text-align:center"><span class="lbl">Ya ahorré</span><div class="u" style="font-weight:700;font-size:16px;margin-top:4px">${plata(m.llevo)}</div></div><div style="text-align:center"><span class="lbl">Me falta</span><div class="u" style="font-weight:700;font-size:16px;margin-top:4px">${plata(Math.max(0, m.necesito - m.llevo))}</div></div></div>
        ${m.fecha ? `<span style="font-size:13px;font-weight:600;color:#E3F1FE">Quiero lograrlo para el ${fechaLarga(m.fecha).toLowerCase()}</span>` : ''}
        <img src="assets/personaje_gafas2.png" alt="" style="position:absolute;right:-14px;top:-26px;width:96px;transform:rotate(10deg)">
      </div>
      <h2 class="sec">Lo que he guardado</h2>
      ${hist.length ? `<div class="lista box">${hist.map(r => `<div class="item"><div class="t"><b>Guardé para la meta</b><span>${fechaLarga(r.fecha)}</span></div><span class="monto in">+ ${plata(r.monto)}</span></div>`).join('')}</div>` : '<p class="lbl" style="margin:0">Cuando guarde plata desde aquí, aparece en esta lista.</p>'}
      <button class="btn" style="margin-top:auto" data-acc="guardarMeta">+ Guardar plata para la meta</button></div>`;
  };
  P.meta.despues = () => caraEn('#cM', { estado: 'seria' });

  P.racha = () => {
    const c = calc();
    const hd = deIso(c.h), Y = hd.getFullYear(), M = hd.getMonth();
    const off = (new Date(Y, M, 1).getDay() + 6) % 7;
    let cel = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<span class="h">${d}</span>`).join('') + '<span></span>'.repeat(off);
    let ok = 0, no = 0;
    for (let d = 1; d <= c.dm; d++) { const f = Y + '-' + pad(M + 1) + '-' + pad(d); const e = c.estadoDia(f); if (e === 'ok') ok++; if (e === 'no') no++; cel += `<span class="${e === 'off' ? '' : e}" aria-label="${d}: ${{ ok: 'cumplido', no: 'fallado', hoy: 'hoy', off: '' }[e]}">${d}</span>`; }
    const est = c.rachaRota ? 'seria' : 'feliz';
    const reto = c.reto;
    return `<div class="pantalla">${top('Mi racha', c.rachaRota ? (c.rachaHoy ? '¡Empecé de nuevo!' : 'Hoy vuelvo a empezar') : 'No me rindo')}
      <div class="box" style="border-radius:26px;padding:18px;display:flex;align-items:center;gap:14px;overflow:hidden">
        <div style="flex:1;display:flex;flex-direction:column;gap:2px"><span class="u" style="font-weight:800;font-size:46px;line-height:1">${c.rachaHoy}</span><span class="u" style="font-weight:700;font-size:15px">${c.rachaHoy === 1 ? 'día seguido' : 'días seguidos'}</span><span style="font-size:12px;font-weight:600;color:#CBE9FD;margin-top:4px">Mi mejor racha: ${c.mejor} ${c.mejor === 1 ? 'día' : 'días'}</span></div>
        <div class="cara" id="cR" style="width:120px"></div></div>
      <p class="lbl" style="margin:-4px 4px 0;font-weight:600">Un día cuenta si cumplo en las 3:</p>
      ${(() => { const k = X.cumpleDia(c.h), fin = c.gastadoHoy <= c.pres / c.dm; const fila = (ok, t, s) => `<div class="item" style="cursor:default"><div class="dot ${ok ? 'ok' : 'off'}" style="width:28px;height:28px;flex:none">${ok ? IC.ok('#1951FC') : ''}</div><div class="t"><b>${t}</b><span>${s}</span></div></div>`;
        return `<div class="lista box"><div class="u" style="font-weight:700;font-size:14px;padding:12px 0 2px">Hoy voy así</div>${fila(fin, 'Finanzas', fin ? 'No paso de ' + plata(c.pres / c.dm) + ' hoy' : 'Hoy pasé los ' + plata(c.pres / c.dm))}${fila(k.uni, 'Universidad', !k.uniHay ? 'Hoy no tengo entregas' : k.uni ? '¡Ya entregué algo!' : 'Me falta marcar una entrega')}${fila(k.obj, 'Objetivos', !k.objHay ? 'Hoy no tengo hábitos ni pendientes' : k.obj ? '¡Ya cumplí algo!' : 'Me falta un hábito o un pendiente')}</div>`; })()}
      <div class="box" style="border-radius:24px;padding:14px 12px"><div class="u" style="text-align:center;font-weight:700;padding-bottom:10px;text-transform:capitalize">${MESES[M]} ${Y}</div><div class="cal">${cel}</div></div>
      <div class="fila2"><div class="box" style="border-radius:22px;padding:14px;display:flex;flex-direction:column;gap:4px"><span class="lbl">Días cumplidos</span><span class="u" style="font-weight:700;font-size:18px">${ok} este mes</span></div><div class="box" style="border-radius:22px;padding:14px;display:flex;flex-direction:column;gap:4px"><span class="lbl">Días fallados</span><span class="u" style="font-weight:700;font-size:18px">${no} este mes</span></div></div>
      <div class="aviso box" style="flex-wrap:wrap"><div class="cara" id="cRe"></div><p>Reto: días sin gastar<span>${!reto ? 'No gasto nada (los gastos fijos no cuentan). ¿Cuántos días aguanto?' : c.retoRoto ? `Se rompió después de ${c.retoDias} ${c.retoDias === 1 ? 'día' : 'días'}. ¡Otra vez!` : `Llevo ${c.retoDias} ${c.retoDias === 1 ? 'día' : 'días'} sin gastar`}</span></p>
        <button class="btn2" data-acc="${reto && !c.retoRoto ? 'retoFin' : 'retoIni'}">${reto && !c.retoRoto ? 'Terminar' : 'Empezar'}</button></div>
      ${barra(false)}</div>`;
  };
  P.racha.despues = () => { const c = calc(); caraEn('#cR', { estado: c.rachaRota ? 'seria' : 'feliz' }); caraEn('#cRe', { estado: c.reto && c.retoRoto ? 'molesta' : 'feliz' }); };

  P.permitir = () => {
    const c = calc();
    return `<div class="pantalla">${top('¿Me lo puedo permitir?', 'Miro antes de comprar')}
      <div class="cara" id="cPe" style="width:220px;align-self:center"></div>
      <div class="cuanto box"><label class="lbl" for="pm">¿Cuánto cuesta?</label><input id="pm" inputmode="numeric" placeholder="$ 0" autocomplete="off"></div>
      <div class="box" style="border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:6px" aria-live="polite"><b class="u" id="pr1" style="font-size:17px">Escribe el precio</b><span class="lbl" id="pr2" style="font-weight:600">Hoy puedo gastar ${plata(Math.max(0, c.quedaHoy))} y en el mes me quedan ${plata(Math.max(0, c.pres - c.gastadoMes))}.</span></div>
      <button class="btn" style="margin-top:auto" data-acc="comprar">Lo compré: anotarlo</button></div>`;
  };
  P.permitir.despues = () => {
    const c = calc(); const cara = new window.Cara($('#cPe'), { pct: c.pct });
    const i = $('#pm'), a = $('#pr1'), b = $('#pr2');
    i.addEventListener('input', () => {
      const v = +i.value.replace(/\D/g, '') || 0; i.value = v ? plata(v) : '';
      const p = c.pres ? (c.gastadoMes + v) / c.pres * 100 : 0; if (v) caraPorPrecio(cara, v, c.quedaHoy, c.pres - c.gastadoMes, p, c.saldo); else if (v > c.saldo) cara.set(Math.max(130, p)); else cara.set(c.pct);
      if (!v) { a.textContent = 'Escribe el precio'; return; }
      if (v > c.saldo) { a.textContent = 'No tengo esa plata'; b.textContent = `Tengo ${plata(Math.max(0, c.saldo))} y me faltarían ${plata(v - Math.max(0, c.saldo))}.`; }
      else if (v <= c.quedaHoy) { a.textContent = '¡Sí, me alcanza!'; b.textContent = `Me quedarían ${plata(c.quedaHoy - v)} para hoy y el mes quedaría en ${Math.round(p)} %.`; }
      else if (c.gastadoMes + v <= c.pres) { a.textContent = 'Me alcanza, pero me paso de lo de hoy'; b.textContent = `Me pasaría ${plata(v - Math.max(0, c.quedaHoy))} de lo de hoy. El mes quedaría en ${Math.round(p)} %.`; }
      else { a.textContent = 'Mejor no: me paso del mes'; b.textContent = `Me pasaría ${plata(c.gastadoMes + v - c.pres)} del presupuesto (${Math.round(p)} %).`; }
      vista.precio = v;
    });
    setTimeout(() => i.focus(), 300);
  };

  P.excel = () => {
    const url = datos.hoja || '';
    const hace = red.ultima ? Math.round((Date.now() - red.ultima) / 60000) : null;
    return `<div class="pantalla">${top('Opciones de Excel', 'Mis cuentas en una hoja')}
      <div class="box" style="border-radius:24px;padding:16px;display:flex;align-items:center;gap:14px"><div style="width:52px;height:52px;flex:none;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center">${IC.hoja.replace('#CBE9FD', '#1951FC')}</div>
        <div class="t"><b>Mis finanzas</b><span>${conectado() ? (red.error ? 'No pude conectar' : 'Conectada' + (hace != null ? ' · última vez ' + (hace < 1 ? 'hace un momento' : 'hace ' + hace + ' min') : '')) : 'Sin conectar (modo prueba)'}</span></div>
        <span style="width:12px;height:12px;border-radius:50%;background:${conectado() && !red.error ? '#9EF0C0' : '#ffd27a'};box-shadow:0 0 10px currentColor"></span></div>
      <h2 class="sec">¿Qué quiero hacer?</h2>
      <div class="lista box">
        <button class="item" data-acc="sync"><div class="t"><b>Sincronizar ahora</b><span>${cola.length ? cola.length + ' pendientes por subir' : 'Traigo lo último de la hoja'}</span></div>${IC.flecha}</button>
        ${url ? `<a class="item" href="${esc(url)}" target="_blank" rel="noopener"><div class="t"><b>Abrir mi hoja</b><span>Se abre en Google Sheets</span></div>${IC.flecha}</a>
        <a class="item" href="${esc(url.replace(/\/edit.*$/, '') + '/export?format=xlsx')}" target="_blank" rel="noopener"><div class="t"><b>Descargar mi hoja</b><span>Archivo .xlsx</span></div>${IC.flecha}</a>` : ''}
      </div>
      <p class="lbl" style="margin:0;font-weight:600">Todo lo que anoto se sube solo a la pestaña Registro. Si no hay internet, se guarda y se sube después.</p>
      <button class="btn2" data-ir="ajustes" style="margin-top:auto;align-self:center">Cambiar conexión</button></div>`;
  };

  P.ajustes = () => {
    const fijos = (datos && datos.fijos) || [];
    return `<div class="pantalla">${top('Ajustes', 'Mi app, a mi manera')}
      <h2 class="sec">Mi presupuesto</h2>
      <div class="lista box"><button class="item" data-acc="presupuesto"><div class="t"><b>Presupuesto mensual</b><span>${plata(datos ? datos.presupuesto : 0)} · se guarda en la hoja</span></div>${IC.lapiz}</button></div>
      <h2 class="sec">Gastos fijos</h2>
      <div class="lista box">${fijos.map((f, i) => `<button class="item" data-fijo="${i}"><div class="t"><b>${esc(f.nombre)}</b><span>${plata(f.monto)} · el día ${f.dia} · ${esc(f.categoria)}${f.activo ? '' : ' · pausado'}</span></div>${IC.lapiz}</button>`).join('')}
        <button class="item" data-acc="fijoNuevo"><div class="t"><b>+ Agregar gasto fijo</b><span>Se anota solo cada mes (ej. plan del celular)</span></div></button></div>
      <h2 class="sec">Conexión con mi hoja</h2>
      <form class="box" id="fcon" style="border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:10px">
        <label class="lbl" for="curl">Dirección del puente (Apps Script)</label><div class="campo box" style="padding:10px 12px"><input id="curl" name="url" type="url" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(cfg.url)}"></div>
        <label class="lbl" for="cpin">PIN</label><div class="campo box" style="padding:10px 12px"><input id="cpin" name="pin" type="password" inputmode="numeric" placeholder="••••" value="${esc(cfg.pin)}"></div>
        <button class="btn2" type="submit" style="background:#fff;color:#1951FC">${conectado() ? 'Guardar y probar' : 'Conectar'}</button>
        ${conectado() ? '<button class="btn-borrar" type="button" data-acc="desconectar">Desconectar</button>' : ''}
      </form>
      <h2 class="sec">Más</h2>
      <div class="lista box"><button class="item" data-acc="intro"><div class="t"><b>Ver la bienvenida otra vez</b><span>La animación del inicio</span></div>${IC.flecha}</button></div>
      <p class="lbl" style="margin:0 0 10px;font-weight:600;text-align:center">Go Ahead! · v1</p>
      ${barra(false)}</div>`;
  };

  // ---------------- Router ----------------
  const vista = {};
  // Universidad y Objetivos (js/universidad-objetivos.js)
  const X = window.GAExtras({ esc, LS, IC, top, barra, toast, pedir, ir: r => ir(r), rerender: () => render(), hoyIso, sumaDias, deIso, isoDe, uid, vista });
  Object.assign(P, X.P);
  let actual = '';
  function ruta() { return (location.hash.slice(1) || 'inicio').split('?')[0]; }
  function ir(r) { if (r === 'back') { if (history.length > 1 && actual !== 'inicio') history.back(); else location.hash = 'inicio'; return; } location.hash = r; }
  function render() {
    let r = ruta();
    if (!P[r]) r = 'inicio';
    if (!datos) r = red.error ? 'error' : 'cargando';
    const mismo = r === actual;
    if (!mismo && actual === 'anotar') form = null;
    const ae = document.activeElement;
    if (mismo && ae && ae.id && app.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return; // no interrumpir mientras escribe
    const sc = mismo && app.firstElementChild ? app.firstElementChild.scrollTop : 0;
    actual = r;
    app.innerHTML = P[r]();
    const p = app.firstElementChild;
    if (mismo) { p.style.animation = 'none'; p.scrollTop = sc; }
    if (P[r].despues) P[r].despues();
  }
  const rerender = () => render();
  window.addEventListener('hashchange', () => { actual = '_'; render(); });

  // ---------------- Acciones ----------------
  app.addEventListener('submit', async e => {
    if (e.target.dataset.xform) { e.preventDefault(); return X.submit(e.target); }
    if (e.target.id !== 'fcon') return; e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const nuevo = { url: f.url.trim(), pin: f.pin.trim() };
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(nuevo.url)) { toast('La dirección debe empezar por https://script.google.com/'); return; }
    const antes = cfg; cfg = nuevo;
    try { toast('Probando…'); const j = await api('datos'); delete j.ok; datos = j; cola = []; red.error = ''; red.ultima = Date.now(); LS.set('cfg', cfg); guardarLocal(); toast('¡Conectado a mi hoja!'); location.hash = 'inicio'; render(); }
    catch (err) { cfg = antes; toast('No conectó: ' + err.message); }
  });

  app.addEventListener('click', async e => {
    const t = e.target.closest('[data-ir],[data-acc],[data-tipo],[data-cat],[data-regalo],[data-editar],[data-filtro],[data-mes],[data-meta],[data-cerrar],[data-fijo],[data-x]');
    if (!t || t.disabled) return;
    const d = t.dataset;
    if (d.ir) { if (d.ir === 'anotar') form = null; if (d.ir === 'nuevaEntrega') vista.ne = null; return ir(d.ir); }
    if (d.x) return X.click(d);
    if (d.tipo) { form.tipo = d.tipo; form.categoria = ''; form.regalo = false; return rerender(); }
    if (d.cat) { form.categoria = d.cat; document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === t)); return; }
    if ('regalo' in d) { form.regalo = !form.regalo; return rerender(); }
    if (d.editar) { nuevoForm(datos.registro[+d.editar]); location.hash = 'anotar'; return; }
    if (d.filtro) { vista.filtro = d.filtro; return rerender(); }
    if (d.mes) { vista.mes = d.mes; return rerender(); }
    if (d.meta) { vista.meta = +d.meta; return rerender(); }
    if (d.cerrar) { const c = calc(); if (d.cerrar === 'semana') LS.set('semanaVista', c.lun); if (d.cerrar === 'hormiga') LS.set('hormigaVista', c.h + c.hormiga[0]); return rerender(); }
    if (d.fijo) return editarFijo(datos.fijos[+d.fijo]);
    const a = d.acc;
    if (a === 'reintentar' || a === 'sync') { if (!conectado()) return toast('Primero conecta tu hoja en Ajustes'); toast('Sincronizando…'); return sincronizar(); }
    if (a === 'guardar') {
      const m = +form.monto || 0;
      if (!m) { toast('Escribe cuánto fue'); $('#monto').focus(); return; }
      if (!form.regalo && !form.categoria) { toast('Elige una categoría'); return; }
      if (form.regalo) {
        hacer('regalo', { fecha: form.fecha, mov: form.tipo === 'Gasto' ? 'Salió' : 'Entró', descripcion: form.descripcion || (form.tipo === 'Gasto' ? 'Gasto' : 'Regalo'), monto: m });
      } else if (form.fila) {
        hacer('editar', { fila: form.fila, antes: form.antes, fecha: form.fecha, tipo: form.tipo, categoria: form.categoria, descripcion: form.descripcion, monto: m });
      } else {
        hacer('anotar', { fecha: form.fecha, tipo: form.tipo, categoria: form.categoria, descripcion: form.descripcion, monto: m });
      }
      const ed = !!form.fila; form = null;
      toast(ed ? 'Cambios guardados' : '¡Listo, anotado!');
      history.length > 1 ? history.back() : (location.hash = 'finanzas');
      return;
    }
    if (a === 'borrar') {
      const r = await pedir({ titulo: '¿Borro este movimiento?', campos: [], boton: 'Sí, borrar' });
      if (!r) return;
      hacer('borrar', { fila: form.fila, antes: form.antes }); form = null; toast('Borrado'); history.back(); return;
    }
    if (a === 'comprar') { nuevoForm(); form.monto = vista.precio || ''; location.hash = 'anotar'; return; }
    if (a === 'guardarMeta') {
      const m = (datos.metas || [])[vista.meta || 0];
      const r = await pedir({ titulo: 'Guardar para ' + m.nombre, campos: [{ name: 'monto', label: '¿Cuánto guardo?', type: 'plata', ph: '20000' }], boton: 'Guardar' });
      if (!r || !+r.monto) return;
      hacer('meta_guardar', { fila: m.fila, nombre: m.nombre, monto: +r.monto, fecha: hoyIso() }); toast('¡Guardado para la meta!'); rerender(); return;
    }
    if (a === 'retoIni') { LS.set('reto', { inicio: hoyIso() }); toast('¡Reto empezado! Hoy no gasto nada.'); return rerender(); }
    if (a === 'retoFin') { LS.set('reto', null); return rerender(); }
    if (a === 'presupuesto') {
      const r = await pedir({ titulo: 'Presupuesto mensual', campos: [{ name: 'valor', label: '¿Cuánto quiero gastar al mes?', type: 'plata', value: datos.presupuesto }], boton: 'Guardar' });
      if (!r || !(+r.valor >= 0)) return;
      hacer('presupuesto', { valor: +r.valor }); toast('Presupuesto actualizado'); return rerender();
    }
    if (a === 'fijoNuevo') return editarFijo(null);
    if (a === 'desconectar') { cfg = { url: '', pin: '' }; LS.set('cfg', cfg); datos = DEMO(); cola = []; guardarLocal(); return rerender(); }
    if (a === 'intro') return mostrarIntro();
  });

  async function editarFijo(f) {
    const r = await pedir({
      titulo: f ? 'Gasto fijo' : 'Nuevo gasto fijo', borrar: !!(f && f.fila), boton: 'Guardar', campos: [
        { name: 'nombre', label: 'Nombre', value: f ? f.nombre : '', ph: 'Plan del celular' },
        { name: 'monto', label: 'Monto', type: 'plata', value: f ? f.monto : '' },
        { name: 'dia', label: 'Día del mes', type: 'number', value: f ? f.dia : 1 },
        { name: 'categoria', label: 'Categoría', type: 'select', value: f ? f.categoria : 'Celular e internet', opciones: datos.categorias.gastos },
        { name: 'activo', label: '¿Activo?', type: 'select', value: f && !f.activo ? 'No' : 'Sí', opciones: ['Sí', 'No'] }
      ]
    });
    if (!r) return;
    if (r === 'borrar') hacer('fijo_borrar', { fila: f.fila });
    else hacer('fijo_guardar', { fila: f ? f.fila : null, nombre: r.nombre, monto: +r.monto, dia: Math.min(31, Math.max(1, +r.dia || 1)), categoria: r.categoria, activo: r.activo !== 'No' });
    toast('Guardado'); rerender();
  }

  // ---------------- Bienvenida ----------------
  function mostrarIntro() {
    const bv = document.getElementById('bienvenida');
    bv.hidden = false; bv.setAttribute('role', 'button'); bv.tabIndex = 0; bv.setAttribute('aria-label', 'Toca para empezar');
    window.Intro(bv, () => { bv.hidden = true; bv.innerHTML = ''; if (!location.hash || location.hash === '#') location.hash = 'inicio'; render(); });
    setTimeout(() => bv.focus(), 100);
  }

  // ---------------- Arranque ----------------
  const params = new URLSearchParams(location.search);
  if (params.get('ir')) { history.replaceState(null, '', location.pathname + '#' + params.get('ir')); }
  if (!params.get('ir')) mostrarIntro(); else document.getElementById('bienvenida').hidden = true;
  render();
  if (conectado()) sincronizar(true);
  window.addEventListener('online', () => sincronizar(true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && conectado() && Date.now() - red.ultima > 60000) sincronizar(true); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
  window.GA = { calc, get datos() { return datos; } };
})();
