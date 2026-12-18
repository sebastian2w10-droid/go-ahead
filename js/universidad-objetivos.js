// Go Ahead! — pantallas de Universidad (entregas y horario) y Objetivos (hábitos, metas largas y pendientes).
// Todo se guarda en el celular (localStorage). app.js llama a window.GAExtras(h) y recibe las pantallas.
window.GAExtras = function (h) {
  'use strict';
  const { esc, LS, IC, top, barra, toast, pedir, ir, rerender, hoyIso, sumaDias, deIso, isoDe, uid, vista } = h;
  const CORTO = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const LETRA = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const LARGO = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const MES3 = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const idxDia = iso => (deIso(iso).getDay() + 6) % 7; // 0 = lunes
  const lunesDe = iso => sumaDias(iso, -idxDia(iso));
  const corto = iso => CORTO[idxDia(iso)] + ' ' + deIso(iso).getDate();
  const ICX = {
    mas: c => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
    chk: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1951FC" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    chkS: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1951FC" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    flechaB: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    reloj: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#CBE9FD" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    basura: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'
  };
  const masTop = (accion, label) => `<button class="volver box" data-x="${accion}" aria-label="${label}">${ICX.mas('#CBE9FD')}</button>`;
  const topMas = (titulo, sub, accion, label) => top(titulo, sub).replace('<div class="tit">', '<div class="tit" style="margin-right:0">').replace(/<\/div>$/, masTop(accion, label) + '</div>');

  // ---------------- Datos ----------------
  let U = LS.get('uni', null) || { materias: [], entregas: [], clases: [] };
  let O = LS.get('obj', null) || { objetivos: [], pendientes: [], pendHechos: {} };
  const gU = () => { LS.set('uni', U); Avisos.programar(); }, gO = () => { LS.set('obj', O); Avisos.programar(); };
  const colorDe = m => 'c' + ((Math.max(0, U.materias.indexOf(m)) % 4) + 1);
  const agregarMateria = m => { m = (m || '').trim(); if (m && !U.materias.includes(m)) U.materias.push(m); return m; };
  const aMin = t => { const [a, b] = String(t || '0:0').split(':').map(Number); return a * 60 + (b || 0); };
  const rango = (a, b) => a ? (b ? `${hora(a)} a ${hora(b)}` : hora(a)) : '';
  const hora = t => { const m = aMin(t); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };

  // hábitos
  const tocaHoy = (o, iso) => o.tipo === 'habito' && o.dias[idxDia(iso)] && iso >= (o.creado || '0000');
  const hecho = (o, iso) => !!(o.hechos && o.hechos[iso]);
  function rachaDe(o) {
    const h = hoyIso(); let n = 0, f = hecho(o, h) ? h : sumaDias(h, -1);
    for (let i = 0; i < 400; i++, f = sumaDias(f, -1)) { if (f < (o.creado || h)) break; if (!o.dias[idxDia(f)]) continue; if (hecho(o, f)) n++; else break; }
    return n;
  }
  function mejorRacha(o) {
    let best = 0, run = 0; const h = hoyIso();
    for (let f = o.creado || h; f <= h; f = sumaDias(f, 1)) { if (!o.dias[idxDia(f)]) continue; if (hecho(o, f)) { run++; best = Math.max(best, run); } else if (f < h) run = 0; }
    return best;
  }
  const diasCumplidos = o => Object.keys(o.hechos || {}).filter(k => o.hechos[k]).length;
  function cuenta(desde, hasta) {
    let si = 0, total = 0;
    O.objetivos.forEach(o => { for (let f = desde; f <= hasta; f = sumaDias(f, 1)) if (tocaHoy(o, f)) { total++; if (hecho(o, f)) si++; } });
    return { si, total };
  }

  // ---------------- Racha: Universidad y Objetivos ----------------
  // Universidad: si ese día vence una entrega, cuenta cuando marco al menos una entrega como lista ese día.
  // Objetivos: si ese día me toca algún hábito o tengo un pendiente para ese día, cuenta cuando cumplo un hábito o tacho un pendiente ese día.
  // Si en un área no hay nada que hacer ese día, esa área cuenta como cumplida.
  function cumpleDia(f) {
    const listaAntes = e => e.hecha && (!e.hechaEn || e.hechaEn < f);
    const uniHay = U.entregas.some(e => e.fecha === f && !listaAntes(e));
    const uniOk = !uniHay || U.entregas.some(e => e.hecha && e.hechaEn === f);
    const objHay = O.objetivos.some(o => tocaHoy(o, f)) || O.pendientes.some(p => p.fecha === f) || (O.pendHechos[f] || 0) > 0;
    const objOk = !objHay || O.objetivos.some(o => hecho(o, f)) || (O.pendHechos[f] || 0) > 0;
    return { uni: uniOk, obj: objOk, uniHay, objHay };
  }

  // ---------------- Resumen para Inicio ----------------
  function resumen() {
    const h = hoyIso();
    const pend = U.entregas.filter(e => !e.hecha).length;
    const hoy = cuenta(h, h);
    return {
      // lo de hoy: próxima clase y entrega más cercana
      uni: (() => {
        const sig = siguienteClase(), prox = U.entregas.filter(e => !e.hecha).sort((a, b) => a.fecha.localeCompare(b.fecha))[0], p = [];
        if (sig) p.push(sig.c.materia + ' ' + sig.tag.replace(/^Hoy /, 'hoy a las ').replace(/^Mañana /, 'mañana ').replace(/^En /, 'en '));
        if (prox) p.push(prox.nombre + ' ' + tagEntrega(prox, h).toLowerCase().replace(/^(lun|mar|mié|jue|vie|sáb|dom)/, 'el $1'));
        return p.length ? p.join(' · ') : (pend ? `${pend} ${pend === 1 ? 'entrega pendiente' : 'entregas pendientes'}` : 'Mis clases y entregas');
      })(),
      // lo de hoy: hábitos que faltan y pendientes sin hacer
      obj: (() => {
        const falta = hoy.total - hoy.si, pe = O.pendientes.filter(p => !p.hecho).length, p = [];
        if (hoy.total) p.push(falta ? `Me ${falta === 1 ? 'falta 1 hábito' : 'faltan ' + falta + ' hábitos'} hoy` : '¡Hábitos de hoy listos!');
        if (pe) p.push(pe + (pe === 1 ? ' pendiente' : ' pendientes'));
        return p.length ? p.join(' · ') : 'Voy por todo';
      })()
    };
  }

  // ---------------- Recordatorios (todo se queda en el celular) ----------------
  // Se muestran con el service worker. Llegan a la hora si la app está abierta o el celular la despierta
  // (sincronización periódica de Chrome); si no, aparecen apenas se abre la app.
  const Avisos = (() => {
    let timers = [];
    const soporta = () => 'Notification' in window;
    async function permiso() {
      if (!soporta()) { toast('Este celular no deja que la app muestre avisos'); return false; }
      if (Notification.permission === 'granted') return true;
      if (Notification.permission === 'denied') { toast('Los avisos están bloqueados: actívalos en los ajustes del navegador'); return false; }
      const r = await Notification.requestPermission();
      if (r !== 'granted') { toast('Sin permiso no puedo recordarte'); return false; }
      activarFondo(); return true;
    }
    function lista() {
      const out = [], h = hoyIso();
      U.entregas.forEach(e => { if (e.recordar && !e.hecha && e.fecha) { const an = e.antes == null ? 1 : e.antes, d = deIso(sumaDias(e.fecha, -an)); const [a, b] = (e.hora || '19:00').split(':').map(Number); d.setHours(a, b || 0, 0, 0); out.push({ key: 'e' + e.id + e.fecha + (e.hora || '') + an, at: d.getTime(), titulo: (an === 0 ? 'Hoy entrego: ' : an === 1 ? 'Mañana entrego: ' : 'En ' + an + ' días entrego: ') + e.nombre, cuerpo: e.materia ? e.materia + ' · ¡a darle!' : '¡A darle!', ir: 'universidad' }); } });
      for (let k = 0; k < 3; k++) {
        const f = sumaDias(h, k);
        O.objetivos.forEach(o => { if (o.recordar && tocaHoy(o, f) && !hecho(o, f)) { const d = deIso(f); const [a, b] = (o.hora || '06:00').split(':').map(Number); d.setHours(a, b || 0, 0, 0); out.push({ key: 'o' + o.id + f, at: d.getTime(), titulo: o.nombre, cuerpo: (o.hasta ? 'De ' + rango(o.hora, o.hasta) + '. ' : '') + '¡Voy por esto!', ir: 'objetivos' }); } });
      }
      O.pendientes.forEach(p => { if (!p.hecho && p.fecha && p.desde) { const d = deIso(p.fecha); const [a, b] = p.desde.split(':').map(Number); d.setHours(a, b || 0, 0, 0); out.push({ key: 'p' + p.id + p.fecha + p.desde, at: d.getTime(), titulo: 'Pendiente: ' + p.texto, cuerpo: p.hasta ? 'De ' + rango(p.desde, p.hasta) : 'Es ahora', ir: 'objetivos' }); } });
      return out;
    }
    async function mostrar(a) {
      const vistos = LS.get('avisados', {}); if (vistos[a.key]) return;
      vistos[a.key] = Date.now(); Object.keys(vistos).forEach(k => { if (Date.now() - vistos[k] > 7 * 864e5) delete vistos[k]; }); LS.set('avisados', vistos);
      guardarParaSW();
      const op = { body: a.cuerpo, icon: 'icons/icono-192.png', badge: 'icons/icono-192.png', tag: a.key, data: { ir: a.ir } };
      try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) return reg.showNotification(a.titulo, op); new Notification(a.titulo, op); } catch (e) { }
    }
    // copia para el service worker (no puede leer localStorage)
    function guardarParaSW() {
      try {
        const rq = indexedDB.open('goahead', 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore('kv');
        rq.onsuccess = () => { const db = rq.result, tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put({ lista: lista(), vistos: LS.get('avisados', {}) }, 'avisos'); tx.oncomplete = () => db.close(); };
      } catch (e) { }
    }
    async function activarFondo() {
      try {
        const reg = await navigator.serviceWorker.ready;
        if (!('periodicSync' in reg)) return;
        const st = await navigator.permissions.query({ name: 'periodic-background-sync' });
        if (st.state === 'granted') await reg.periodicSync.register('recordatorios', { minInterval: 60 * 60 * 1000 });
      } catch (e) { }
    }
    // lo que el service worker ya avisó con la app cerrada no se repite
    function vistosDelSW() {
      return new Promise(res => {
        try {
          const rq = indexedDB.open('goahead', 1);
          rq.onupgradeneeded = () => rq.result.createObjectStore('kv');
          rq.onerror = () => res({});
          rq.onsuccess = () => { const db = rq.result, g = db.transaction('kv').objectStore('kv').get('avisos'); g.onsuccess = () => { db.close(); res((g.result && g.result.vistos) || {}); }; g.onerror = () => { db.close(); res({}); }; };
        } catch (e) { res({}); }
      });
    }
    async function programar() {
      timers.forEach(clearTimeout); timers = [];
      if (!soporta() || Notification.permission !== 'granted') return;
      LS.set('avisados', Object.assign(await vistosDelSW(), LS.get('avisados', {})));
      const ahora = Date.now(), hoy0 = deIso(hoyIso()).getTime();
      lista().forEach(a => {
        if (a.at <= ahora) { if (a.at >= hoy0) mostrar(a); } // se me pasó hoy: aviso al abrir
        else if (a.at - ahora < 864e5) timers.push(setTimeout(() => mostrar(a), a.at - ahora));
      });
      guardarParaSW();
    }
    if (soporta() && Notification.permission === 'granted') activarFondo();
    return { permiso, programar };
  })();

  const P = {};
  // borrar con opción de deshacer (5 segundos)
  function deshacer(texto, volver) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const e = document.createElement('div'); e.className = 'toast toast-x'; e.setAttribute('role', 'status');
    e.innerHTML = `<span>${esc(texto)}</span><button type="button">Deshacer</button>`;
    e.querySelector('button').onclick = () => { volver(); e.remove(); rerender(); };
    document.body.appendChild(e); setTimeout(() => e.remove(), 5000);
  }

  // ---------------- Universidad ----------------
  function clasesDeHoy() { const d = idxDia(hoyIso()); return U.clases.filter(c => c.dia === d).sort((a, b) => aMin(a.ini) - aMin(b.ini)); }
  function siguienteClase() {
    if (!U.clases.length) return null;
    const ahora = new Date(), d0 = (ahora.getDay() + 6) % 7, m0 = ahora.getHours() * 60 + ahora.getMinutes();
    for (let k = 0; k < 7; k++) {
      const d = (d0 + k) % 7;
      const l = U.clases.filter(c => c.dia === d && (k > 0 || aMin(c.ini) > m0)).sort((a, b) => aMin(a.ini) - aMin(b.ini));
      if (l.length) { const c = l[0]; const falta = k === 0 ? aMin(c.ini) - m0 : null; return { c, tag: k === 0 ? (falta < 60 ? `En ${falta} min` : `Hoy ${hora(c.ini)}`) : k === 1 ? `Mañana ${hora(c.ini)}` : `${CORTO[d]} ${hora(c.ini)}` }; }
    }
    return null;
  }
  const tagEntrega = (e, h) => e.fecha < h && !e.hecha ? 'Atrasada' : e.fecha === h ? 'Hoy' : e.fecha === sumaDias(h, 1) ? 'Mañana' : corto(e.fecha);

  P.universidad = () => {
    const h = hoyIso(), lun = lunesDe(h), dom = sumaDias(lun, 6);
    const sem = U.entregas.filter(e => e.fecha >= lun && e.fecha <= dom);
    const listas = sem.filter(e => e.hecha).length;
    const lista = U.entregas.filter(e => !e.hecha || e.fecha >= lun).sort((a, b) => (a.hecha - b.hecha) || a.fecha.localeCompare(b.fecha));
    const hoyC = clasesDeHoy(), sig = siguienteClase();
    const subH = U.clases.length ? (hoyC.length ? `Hoy tengo ${hoyC.length} ${hoyC.length === 1 ? 'clase' : 'clases'}${sig && sig.c.dia === idxDia(h) ? ' · la próxima a las ' + hora(sig.c.ini) : ''}` : 'Hoy no tengo clases') : 'Arma tu semana de clases';
    return `<div class="pantalla">${top('Universidad', '¿Qué tengo pendiente?')}
      <div class="box" style="border-radius:24px;padding:16px;display:flex;align-items:center;gap:14px">
        <div style="flex:1;display:flex;flex-direction:column;gap:6px"><span class="lbl">Esta semana voy así</span><span class="u" style="font-weight:800;font-size:22px">${listas} de ${sem.length}</span><span style="font-size:12px;font-weight:600;color:#E3F1FE">entregas listas</span><div class="barra-p" style="height:8px"><div style="width:${sem.length ? listas / sem.length * 100 : 0}%;background:#fff"></div></div></div>
        <img src="assets/personaje_gafas2.png" alt="" style="width:78px;height:auto;display:block;flex:none"></div>
      <h2 class="sec">Mis entregas</h2>
      ${lista.length ? `<div style="display:flex;flex-direction:column;gap:10px">${lista.map(e => `<div class="fila-x box"><button class="chk ${e.hecha ? 'on' : ''}" data-x="entregaHecha" data-id="${e.id}" aria-label="${e.hecha ? 'Marcar como no lista' : 'Marcar como lista'}">${e.hecha ? ICX.chk : ''}</button><button class="t" data-x="entregaEditar" data-id="${e.id}" style="background:none;border:0;padding:0;text-align:left;color:#fff;cursor:pointer"><b>${esc(e.nombre)}</b><span>${esc(e.materia || 'Sin materia')}</span></button><span class="tag ${e.fecha < h && !e.hecha ? 'tarde' : ''}">${tagEntrega(e, h)}</span></div>`).join('')}</div>`
        : '<p class="lbl" style="margin:0;font-weight:600">No tengo entregas anotadas. ¡Qué paz!</p>'}
      <button class="btn-pill" data-ir="nuevaEntrega">${ICX.mas('#1951FC')}Nueva entrega</button>
      <button class="fila-x box" data-ir="horario" style="color:#fff;cursor:pointer;text-align:left">${IC.cal}<div class="t"><b>Mi horario</b><span>${subH}</span></div>${IC.flecha}</button>
      ${barra(false)}</div>`;
  };

  const CUANDO = ['El mismo día', '1 día antes', '2 días antes'];
  P.nuevaEntrega = () => {
    const f = vista.ne || (vista.ne = { nombre: '', materia: U.materias[0] || '', fecha: sumaDias(hoyIso(), 1) });
    return `<div class="pantalla">${top('Nueva entrega', '¿Qué tengo que entregar?')}
      <span class="sec">¿Qué es?</span>
      <div class="campo box"><input id="neNombre" maxlength="80" placeholder="Ej: Ensayo creativo" value="${esc(f.nombre)}" aria-label="¿Qué es?"></div>
      <span class="sec">¿De qué materia?</span>
      <div class="chips">${U.materias.map(m => `<button class="chip ${m === f.materia ? 'on' : ''}" data-x="neMateria" data-m="${esc(m)}">${esc(m)}</button>`).join('')}<button class="chip" data-x="materiaNueva">+ Otra</button></div>
      <span class="sec">¿Para cuándo?</span>
      <div class="campo box">${IC.cal}<input id="neFecha" type="date" value="${f.fecha}" aria-label="¿Para cuándo?"></div>
      <div class="lista box"><button class="item interruptor ${f.recordar ? 'on' : ''}" data-x="neRecordar" aria-pressed="${!!f.recordar}"><div class="t"><b>Recordarme</b><span>Me avisa el día y la hora que elija</span></div><span class="sw"></span></button>${f.recordar ? `<div class="item" style="cursor:default"><label class="t" for="neAntes"><b>¿Cuándo?</b></label><select id="neAntes" class="in-hora">${CUANDO.map((t, i) => `<option value="${i}" ${(f.antes == null ? 1 : f.antes) === i ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="item" style="cursor:default"><label class="t" for="neHora"><b>Hora del aviso</b></label><input id="neHora" class="in-hora" type="time" value="${f.hora || '19:00'}"></div>` : ''}</div>
      <button class="btn" style="margin-top:auto" data-x="neGuardar">¡Listo, a darle!</button></div>`;
  };
  P.nuevaEntrega.despues = () => {
    const f = vista.ne;
    document.getElementById('neNombre').addEventListener('input', e => f.nombre = e.target.value);
    document.getElementById('neFecha').addEventListener('change', e => f.fecha = e.target.value || hoyIso());
    const na = document.getElementById('neAntes'); if (na) na.addEventListener('change', e => f.antes = +e.target.value);
    const nh = document.getElementById('neHora'); if (nh) nh.addEventListener('change', e => f.hora = e.target.value || '19:00');
    if (!f.nombre) setTimeout(() => { const i = document.getElementById('neNombre'); if (i) i.focus(); }, 300);
  };

  P.horario = () => {
    const sig = siguienteClase();
    const hoyD = idxDia(hoyIso());
    let h0 = 7, h1 = 19;
    U.clases.forEach(c => { h0 = Math.min(h0, Math.floor(aMin(c.ini) / 60)); h1 = Math.max(h1, Math.ceil(aMin(c.fin) / 60)); });
    const R = 33, TOP = 26, alto = TOP + (h1 - h0) * R;
    const col = i => `calc(32px + (100% - 32px) * ${i} / 6)`, ancho = 'calc((100% - 32px) / 6)';
    let g = LETRA.slice(0, 6).map((d, i) => `<span class="h-dia ${i === hoyD ? 'hoy' : ''}" style="left:${col(i)};width:${ancho}"><i>${d}</i></span>`).join('');
    if (hoyD < 6) g += `<div class="h-hoy" style="top:${TOP}px;left:${col(hoyD)};width:${ancho}"></div>`;
    for (let x = h0; x <= h1; x++) { const y = TOP + (x - h0) * R; g += `<div class="h-ln" style="top:${y}px"></div>${x < h1 ? `<span class="h-hr" style="top:${y + 2}px">${x}:00</span>` : ''}`; }
    U.clases.forEach(c => {
      if (c.dia > 5) return;
      const y = TOP + (aMin(c.ini) / 60 - h0) * R, hh = (aMin(c.fin) - aMin(c.ini)) / 60 * R;
      g += `<button class="h-cl ${colorDe(c.materia)}" data-x="claseEditar" data-id="${c.id}" style="left:calc(${col(c.dia)} + 2px);width:calc(${ancho} - 4px);top:${y + 2}px;height:${Math.max(18, hh - 4)}px" aria-label="${esc(c.materia)}, ${LARGO[c.dia]} de ${hora(c.ini)} a ${hora(c.fin)}"><b>${esc(c.materia)}</b>${hh > 34 ? `<span>${esc(c.salon || '')}</span>` : ''}</button>`;
    });
    const n = new Date(), mn = n.getHours() * 60 + n.getMinutes();
    if (hoyD < 6 && mn >= h0 * 60 && mn <= h1 * 60) { const y = TOP + (mn / 60 - h0) * R; g += `<div class="h-ahora" aria-hidden="true" style="top:${y}px;left:calc(${col(hoyD)} - 3px);width:calc(${ancho} + 3px)"></div>`; }
    return `<div class="pantalla">${topMas('Horario', 'Mi semana de clases', 'claseNueva', 'Agregar clase')}
      ${sig ? `<div class="box" style="border-radius:24px;padding:14px 16px;display:flex;align-items:center;gap:12px"><div class="t"><span class="lbl">Mi siguiente clase</span><b class="u" style="font-size:17px">${esc(sig.c.materia)}</b><span>${hora(sig.c.ini)} a ${hora(sig.c.fin)}${sig.c.salon ? ' · ' + esc(sig.c.salon) : ''}</span></div><span class="tag">${sig.tag}</span></div>`
        : `<div class="box" style="border-radius:24px;padding:14px 16px"><div class="t"><b>Aún no tengo clases</b><span>Toca el + para agregar la primera</span></div></div>`}
      <div class="box" style="border-radius:24px;padding:12px 10px 10px"><div class="h-grid" style="height:${alto}px">${g}</div></div>
      ${barra(false)}</div>`;
  };

  async function editarClase(c) {
    const r = await pedir({
      titulo: c ? 'Editar clase' : 'Nueva clase', borrar: !!c, boton: 'Guardar', campos: [
        { name: 'materia', label: 'Materia', value: c ? c.materia : '', ph: U.materias[0] || 'Ej: Cálculo' },
        { name: 'dia', label: 'Día', type: 'select', value: LARGO[c ? c.dia : Math.min(5, idxDia(hoyIso()))], opciones: LARGO.slice(0, 6) },
        { name: 'ini', label: 'Desde', type: 'time', value: c ? c.ini : '07:00' },
        { name: 'fin', label: 'Hasta', type: 'time', value: c ? c.fin : '09:00' },
        { name: 'salon', label: 'Salón (opcional)', value: c ? c.salon : '', ph: 'Ej: 301', req: false }
      ]
    });
    if (!r) return;
    if (r === 'borrar') { const i = U.clases.indexOf(c); U.clases = U.clases.filter(x => x !== c); gU(); deshacer('Clase borrada', () => { U.clases.splice(i, 0, c); gU(); }); return rerender(); }
    if (aMin(r.fin) <= aMin(r.ini)) { toast('La hora de salida debe ser después de la de entrada'); return; }
    const d = { id: c ? c.id : uid(), materia: agregarMateria(r.materia), dia: LARGO.indexOf(r.dia), ini: r.ini, fin: r.fin, salon: (r.salon || '').trim() };
    if (c) Object.assign(c, d); else U.clases.push(d);
    gU(); toast('Clase guardada'); rerender();
  }
  async function editarEntrega(e) {
    const campos = [{ name: 'nombre', label: '¿Qué es?', value: e.nombre }];
    campos.push(U.materias.length ? { name: 'materia', label: 'Materia', type: 'select', value: e.materia, opciones: U.materias } : { name: 'materia', label: 'Materia', value: e.materia, req: false });
    campos.push({ name: 'fecha', label: '¿Para cuándo?', type: 'date', value: e.fecha });
    campos.push({ name: 'recordar', label: 'Recordarme', type: 'select', value: e.recordar ? CUANDO[e.antes == null ? 1 : e.antes] : 'No', opciones: ['No', ...CUANDO] });
    campos.push({ name: 'hora', label: 'Hora del aviso', type: 'time', value: e.hora || '19:00', req: false });
    const r = await pedir({ titulo: 'Editar entrega', borrar: true, boton: 'Guardar', campos });
    if (!r) return;
    if (r === 'borrar') { const i = U.entregas.indexOf(e); U.entregas = U.entregas.filter(x => x !== e); gU(); deshacer('Entrega borrada', () => { U.entregas.splice(i, 0, e); gU(); }); return rerender(); }
    const rec = r.recordar !== 'No' && (e.recordar || await Avisos.permiso());
    Object.assign(e, { nombre: r.nombre.trim() || e.nombre, materia: agregarMateria(r.materia), fecha: r.fecha || e.fecha, recordar: !!rec, antes: rec ? CUANDO.indexOf(r.recordar) : (e.antes == null ? 1 : e.antes), hora: r.hora || e.hora || '19:00' }); gU(); toast('Guardado'); rerender();
  }

  // ---------------- Objetivos ----------------
  P.objetivos = () => {
    const h = hoyIso(), mes = cuenta(h.slice(0, 8) + '01', h);
    const av = mes.total ? Math.round(mes.si / mes.total * 100) : 0;
    const hoyL = O.objetivos.filter(o => tocaHoy(o, h));
    const largos = O.objetivos.filter(o => o.tipo === 'largo');
    return `<div class="pantalla">${top('Objetivos', 'Voy por todo')}
      <div class="box" style="border-radius:26px;padding:18px;display:flex;align-items:center;gap:16px">
        <div class="anillo" style="width:96px;height:96px;flex:none;background:conic-gradient(#fff 0 ${av}%,rgba(255,255,255,.15) ${av}% 100%)"><div style="width:74px;height:74px"><span class="u" style="font-weight:800;font-size:18px">${mes.si}/${mes.total}</span></div></div>
        <div style="display:flex;flex-direction:column;gap:6px"><span class="u" style="font-weight:800;font-size:18px;line-height:1.15">¡Lo estoy logrando!</span><span style="font-size:13px;font-weight:600;color:#CBE9FD">objetivos cumplidos este mes</span>
          <button class="btn-semana" data-ir="semana">Mi semana${ICX.flechaB.replace('#fff', '#1951FC')}</button></div></div>
      <h2 class="sec">Para hoy</h2>
      ${hoyL.length ? `<div style="display:flex;flex-direction:column;gap:10px">${hoyL.map(o => `<div class="fila-x box"><button class="chk ${hecho(o, h) ? 'on' : ''}" data-x="habito" data-id="${o.id}" aria-label="${hecho(o, h) ? 'Desmarcar' : 'Marcar como cumplido'}">${hecho(o, h) ? ICX.chk : ''}</button><button class="t" data-x="verObj" data-id="${o.id}" style="background:none;border:0;padding:0;text-align:left;color:#fff;cursor:pointer"><b>${esc(o.nombre)}</b><span>${o.recordar && o.hora ? rango(o.hora, o.hasta) + ' · ' : ''}${o.dias.every(Boolean) ? 'Todos los días' : o.dias.map((v, i) => v ? CORTO[i] : '').filter(Boolean).join(', ')}</span></button><span class="tag">Hábito</span></div>`).join('')}</div>`
        : '<p class="lbl" style="margin:0;font-weight:600">Hoy no tengo hábitos. Agrega uno con "Nuevo objetivo".</p>'}
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><h2 class="sec">Pendientes</h2><span class="lbl" style="font-weight:600">Toca uno para ponerle hora</span></div>
      <form class="box pend-add" data-xform="pend"><input id="pendTxt" maxlength="80" autocomplete="off" placeholder="Anotar un pendiente…" aria-label="Anotar un pendiente"><button type="submit" aria-label="Agregar pendiente">${ICX.mas('#1951FC')}</button></form>
      ${O.pendientes.length ? `<div class="lista box">${O.pendientes.map(p => `<div class="item pend-it ${p.hecho ? 'hecho' : ''}"><button class="chk ${p.hecho ? 'on' : ''}" data-x="pendHecho" data-id="${p.id}" aria-label="Marcar como hecho">${p.hecho ? ICX.chk : ''}</button><button class="t" data-x="pendEditar" data-id="${p.id}" style="background:none;border:0;padding:0;text-align:left;color:#fff;cursor:pointer"><b>${esc(p.texto)}</b>${p.fecha && p.desde ? `<span>${p.fecha === h ? 'Hoy' : p.fecha === sumaDias(h, 1) ? 'Mañana' : corto(p.fecha)} · ${rango(p.desde, p.hasta)}</span>` : ''}</button>${p.hecho ? '<span class="lbl">¡Hecho!</span>' : `<button class="reloj" data-x="pendEditar" data-id="${p.id}" aria-label="Ponerle hora">${p.desde ? '' : ICX.reloj}</button>`}</div>`).join('')}</div>` : ''}
      <h2 class="sec">A largo plazo</h2>
      ${largos.length ? `<div style="display:flex;flex-direction:column;gap:10px">${largos.map(o => `<button class="fila-x box" data-x="verObj" data-id="${o.id}" style="flex-direction:column;align-items:stretch;gap:8px;color:#fff;cursor:pointer;text-align:left"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:15px;font-weight:800">${esc(o.nombre)}</b>${o.fecha ? `<span class="tag">${MES3[deIso(o.fecha).getMonth()]}</span>` : ''}</div><div class="barra-p" style="height:8px"><div style="width:${o.progreso || 0}%"></div></div></button>`).join('')}</div>`
        : '<p class="lbl" style="margin:0;font-weight:600">Aquí van las metas grandes, como terminar un curso.</p>'}
      <button class="btn-pill" data-x="objNuevo">${ICX.mas('#1951FC')}Nuevo objetivo</button>
      ${barra(false)}</div>`;
  };

  function formObj(f, editar) {
    return `<span class="sec">Mi objetivo</span>
      <div class="campo box"><input id="obNombre" maxlength="80" placeholder="Ej: Leer 20 minutos" value="${esc(f.nombre)}" aria-label="Mi objetivo"></div>
      <div class="seg box" style="grid-template-columns:1fr 1fr" role="tablist"><button role="tab" class="${f.tipo === 'habito' ? 'on' : ''}" aria-selected="${f.tipo === 'habito'}" data-x="obTipo" data-t="habito">Hábito</button><button role="tab" class="${f.tipo === 'largo' ? 'on' : ''}" aria-selected="${f.tipo === 'largo'}" data-x="obTipo" data-t="largo">A largo plazo</button></div>
      ${f.tipo === 'habito' ? `<span class="sec">¿Qué días?</span><div class="dias-sel">${LETRA.map((d, i) => `<button class="${f.dias[i] ? 'on' : ''}" data-x="obDia" data-i="${i}" aria-pressed="${f.dias[i]}" aria-label="${LARGO[i]}">${d}</button>`).join('')}</div>
        <div class="lista box"><button class="item interruptor ${f.recordar ? 'on' : ''}" data-x="obRecordar" aria-pressed="${!!f.recordar}"><div class="t"><b>Recordarme</b><span>Me avisa a la hora de empezar</span></div><span class="sw"></span></button>${f.recordar ? `<div class="item" style="cursor:default"><label class="t" for="obHora"><b>Desde</b></label><input id="obHora" class="in-hora" type="time" value="${f.hora || '06:00'}"></div><div class="item" style="cursor:default"><label class="t" for="obHasta"><b>Hasta</b><span>Opcional</span></label><input id="obHasta" class="in-hora" type="time" value="${f.hasta || ''}"></div>` : ''}</div>`
        : `<span class="sec">¿Para cuándo?</span><div class="campo box">${IC.cal}<input id="obFecha" type="date" value="${f.fecha || ''}" aria-label="¿Para cuándo?"></div>
           ${editar ? `<span class="sec">¿Cuánto llevo?</span><div class="campo box" style="gap:14px"><input id="obProg" type="range" min="0" max="100" step="5" value="${f.progreso || 0}" aria-label="Cuánto llevo" style="flex:1;accent-color:#fff"><b class="u" id="obProgTxt" style="width:52px;text-align:right">${f.progreso || 0}%</b></div>` : ''}`}`;
  }
  function enlazarForm(f) {
    const n = document.getElementById('obNombre'); n.addEventListener('input', e => f.nombre = e.target.value);
    const ho = document.getElementById('obHora'); if (ho) ho.addEventListener('change', e => f.hora = e.target.value || '06:00');
    const ha = document.getElementById('obHasta'); if (ha) ha.addEventListener('change', e => f.hasta = e.target.value || '');
    const fe = document.getElementById('obFecha'); if (fe) fe.addEventListener('change', e => f.fecha = e.target.value);
    const pr = document.getElementById('obProg'); if (pr) pr.addEventListener('input', e => { f.progreso = +e.target.value; document.getElementById('obProgTxt').textContent = f.progreso + '%'; });
  }

  P.nuevoObjetivo = () => {
    const f = vista.no || (vista.no = { nombre: '', tipo: 'habito', dias: [true, true, true, true, true, false, false], fecha: '' });
    return `<div class="pantalla">${top('Nuevo objetivo', '¿Qué me propongo?')}${formObj(f, false)}<button class="btn" style="margin-top:auto" data-x="obCrear">¡Voy por esto!</button></div>`;
  };
  P.nuevoObjetivo.despues = () => { enlazarForm(vista.no); if (!vista.no.nombre) setTimeout(() => { const i = document.getElementById('obNombre'); if (i) i.focus(); }, 300); };

  P.objetivo = () => {
    const o = O.objetivos.find(x => x.id === vista.objId);
    if (!o) { setTimeout(() => ir('objetivos'), 0); return '<div class="pantalla"></div>'; }
    const f = vista.eo && vista.eo.id === o.id ? vista.eo : (vista.eo = JSON.parse(JSON.stringify(o)));
    const stats = o.tipo === 'habito'
      ? `<div style="flex:1;display:flex;flex-direction:column;gap:2px"><span class="lbl">Días cumplidos</span><span class="u" style="font-weight:800;font-size:22px">${diasCumplidos(o)}</span></div><div style="width:1px;background:rgba(203,233,253,.25)"></div><div style="flex:1;display:flex;flex-direction:column;gap:2px;padding-left:6px"><span class="lbl">Mi mejor racha</span><span class="u" style="font-weight:800;font-size:22px">${mejorRacha(o)} ${mejorRacha(o) === 1 ? 'día' : 'días'}</span></div>`
      : `<div style="flex:1;display:flex;flex-direction:column;gap:2px"><span class="lbl">Ya llevo</span><span class="u" style="font-weight:800;font-size:22px">${o.progreso || 0}%</span></div><div style="width:1px;background:rgba(203,233,253,.25)"></div><div style="flex:1;display:flex;flex-direction:column;gap:2px;padding-left:6px"><span class="lbl">Para el</span><span class="u" style="font-weight:800;font-size:18px">${o.fecha ? corto(o.fecha) + ' ' + MES3[deIso(o.fecha).getMonth()] : 'Sin fecha'}</span></div>`;
    return `<div class="pantalla">${top('Mi objetivo', 'Lo puedo cambiar')}
      <div class="box" style="border-radius:24px;padding:16px;display:flex;gap:10px">${stats}</div>
      ${formObj(f, true)}
      <div style="margin-top:auto;display:flex;flex-direction:column;gap:10px"><button class="btn" data-x="obGuardar">Guardar cambios</button><button class="btn2" data-x="obBorrar" style="width:100%;border-radius:24px;display:flex;align-items:center;justify-content:center;gap:8px">${ICX.basura}Borrar objetivo</button></div></div>`;
  };
  P.objetivo.despues = () => enlazarForm(vista.eo);

  P.semana = () => {
    const h = hoyIso(), lun = lunesDe(h), hoyD = idxDia(h);
    const t = cuenta(lun, h);
    const habs = O.objetivos.filter(o => o.tipo === 'habito');
    const porDia = Array.from({ length: 7 }, (_, i) => { const f = sumaDias(lun, i); let si = 0, tot = 0; habs.forEach(o => { if (tocaHoy(o, f)) { tot++; if (hecho(o, f)) si++; } }); return { si, tot, fut: i > hoyD }; });
    const bars = porDia.map((d, i) => `<div class="s-bar ${d.fut ? 'fut' : ''}"><span class="lbl" style="font-size:11px">${d.fut ? '' : d.si}</span><div class="s-tubo"><div style="height:${d.tot ? Math.max(6, d.si / d.tot * 100) : 0}%;${i === hoyD ? 'background:#fff' : ''}"></div></div><span class="${i === hoyD ? 's-hoy' : 'lbl'}" style="font-size:12px;font-weight:800">${LETRA[i]}</span></div>`).join('');
    const filas = habs.map(o => {
      let si = 0, tot = 0;
      const dots = LETRA.map((_, i) => { const f = sumaDias(lun, i); if (!tocaHoy(o, f)) return '<span class="s-dot nada"></span>'; if (i > hoyD) return '<span class="s-dot fut"></span>'; tot++; if (hecho(o, f)) { si++; return `<span class="s-dot si">${ICX.chkS}</span>`; } return i === hoyD ? '<span class="s-dot fut"></span>' : '<span class="s-dot no"></span>'; }).join('');
      return `<button class="fila-x box" data-x="verObj" data-id="${o.id}" style="flex-direction:column;align-items:stretch;gap:10px;color:#fff;cursor:pointer;text-align:left"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:15px;font-weight:800">${esc(o.nombre)}</b><span class="tag">${si} de ${tot}</span></div><div style="display:flex;justify-content:space-between">${dots}</div></button>`;
    }).join('');
    let ph = 0; for (let i = 0; i <= hoyD; i++) ph += O.pendHechos[sumaDias(lun, i)] || 0;
    return `<div class="pantalla">${top('Mi semana', '¿Cómo voy estos 7 días?')}
      <div class="box" style="border-radius:24px;padding:16px;display:flex;align-items:center;gap:14px">
        <div style="flex:1;display:flex;flex-direction:column;gap:6px"><span class="lbl">Esta semana llevo</span><span class="u" style="font-weight:800;font-size:22px">${t.si} de ${t.total}</span><span style="font-size:12px;font-weight:600;color:#E3F1FE">objetivos cumplidos hasta hoy</span><div class="barra-p" style="height:8px"><div style="width:${t.total ? t.si / t.total * 100 : 0}%;background:#fff"></div></div></div>
        <img src="assets/personaje_gafas2.png" alt="" style="width:78px;height:auto;display:block;flex:none"></div>
      <div class="box" style="border-radius:24px;padding:14px 12px 12px"><div style="display:flex;align-items:flex-end">${bars}</div></div>
      <h2 class="sec">Día por día</h2>
      ${filas ? `<div style="display:flex;flex-direction:column;gap:10px">${filas}</div>` : '<p class="lbl" style="margin:0;font-weight:600">Cuando tenga hábitos, aquí veo cada día de la semana.</p>'}
      <div class="box" style="border-radius:20px;padding:13px 16px;display:flex;align-items:center;gap:12px"><div class="t"><b>Pendientes hechos</b><span>Tareas cortas que taché esta semana</span></div><span class="u" style="font-weight:800;font-size:20px">${ph}</span></div>
      ${barra(false)}</div>`;
  };

  P.celebracion = () => {
    const c = vista.celebra || { nombre: 'Mi objetivo', extra: '' };
    const conf = [[165, 97, 14, 4, '#fff', 101], [274, 68, 14, 4, '#9EF0C0', 93], [109, 39, 10, 6, '#fff', 22], [63, 134, 14, 16, '#fff', 161], [295, 319, 8, 4, '#fff', 101], [285, 459, 10, 6, '#CBE9FD', 34], [52, 317, 14, 4, '#3781FC', 146], [105, 274, 14, 6, '#3781FC', 174], [238, 319, 10, 6, '#CBE9FD', 116], [92, 377, 8, 16, '#3781FC', 62], [311, 57, 14, 6, '#CBE9FD', 30], [138, 262, 14, 4, '#fff', 178], [236, 201, 14, 4, '#1951FC', 43], [30, 131, 8, 16, '#CBE9FD', 73], [337, 139, 10, 16, '#CBE9FD', 3], [201, 73, 14, 6, '#fff', 123], [316, 355, 14, 4, '#1951FC', 173], [134, 164, 8, 6, '#9EF0C0', 1]]
      .map(([x, y, w, hh, col, r], i) => `<span class="confeti" style="left:${x / 390 * 100}%;top:${y}px;width:${w}px;height:${hh}px;background:${col};transform:rotate(${r}deg);animation-delay:${(i % 6) * .12}s"></span>`).join('');
    return `<div class="pantalla" style="overflow:hidden">${conf}
      <div class="centro" style="position:relative"><div class="dios-cara" id="cCel" style="width:240px;transform:rotate(-6deg)"></div>
        <h1 class="u" style="margin:0;font-weight:800;font-size:40px;line-height:1.05">¡LO<br>LOGRÉ!</h1>
        <span style="font-size:16px;font-weight:700;color:#CBE9FD">${esc(c.nombre)} ${c.que || 'cumplido'}</span>
        ${c.extra ? `<span class="box" style="border-radius:999px;padding:10px 18px;font-family:Unbounded,sans-serif;font-weight:700;font-size:14px">${c.extra}</span>` : ''}</div>
      <button class="btn" style="margin-top:auto" data-x="aSeguir">¡A seguir!</button></div>`;
  };
  P.celebracion.despues = () => { const e = document.getElementById('cCel'); if (e) window.CaraRisa(e); };

  function celebrar(nombre, extra, que) { vista.celebra = { nombre, extra, que: que || 'cumplido' }; ir('celebracion'); }

  // ---------------- Acciones ----------------
  async function click(d) {
    const x = d.x, h = hoyIso();
    const ent = () => U.entregas.find(e => e.id === d.id), obj = () => O.objetivos.find(o => o.id === d.id);
    if (x === 'entregaHecha') {
      const e = ent(); if (!e) return rerender();
      e.hecha = !e.hecha; if (e.hecha) e.hechaEn = h; else delete e.hechaEn; gU(); if (!e.hecha) return rerender();
      const lun = lunesDe(h), dom = sumaDias(lun, 6), sem = U.entregas.filter(k => k.fecha >= lun && k.fecha <= dom);
      return celebrar(e.nombre, sem.includes(e) ? `${sem.filter(k => k.hecha).length} de ${sem.length} listas esta semana` : '¡Entrega lista!', 'entregado');
    }
    if (x === 'entregaEditar') { const e = ent(); if (e) editarEntrega(e); return; }
    if (x === 'neRecordar') { if (!vista.ne.recordar && !(await Avisos.permiso())) return; vista.ne.recordar = !vista.ne.recordar; return rerender(); }
    if (x === 'obRecordar') { const f2 = location.hash === '#nuevoObjetivo' ? vista.no : vista.eo; if (!f2.recordar && !(await Avisos.permiso())) return; f2.recordar = !f2.recordar; return rerender(); }
    if (x === 'neMateria') { vista.ne.materia = d.m; return rerender(); }
    if (x === 'materiaNueva') {
      const r = await pedir({ titulo: 'Nueva materia', campos: [{ name: 'm', label: 'Nombre de la materia', ph: 'Ej: Cálculo' }], boton: 'Agregar' });
      if (!r || !r.m.trim()) return; const m = agregarMateria(r.m); gU(); if (vista.ne) vista.ne.materia = m; return rerender();
    }
    if (x === 'neGuardar') {
      const f = vista.ne; if (!f.nombre.trim()) { toast('Escribe qué es'); const i = document.getElementById('neNombre'); if (i) i.focus(); return; }
      U.entregas.push({ id: uid(), nombre: f.nombre.trim(), materia: f.materia || '', fecha: f.fecha || h, hecha: false, recordar: !!f.recordar, antes: f.antes == null ? 1 : f.antes, hora: f.hora || '19:00' }); gU(); vista.ne = null;
      toast('¡Listo, a darle!'); return ir('back');
    }
    if (x === 'claseNueva') return editarClase(null);
    if (x === 'claseEditar') { const c = U.clases.find(k => k.id === d.id); if (c) editarClase(c); return; }
    if (x === 'habito') {
      const o = obj(); if (!o) return; o.hechos = o.hechos || {};
      if (o.hechos[h]) { delete o.hechos[h]; gO(); return rerender(); }
      o.hechos[h] = true; gO(); const r = rachaDe(o);
      return celebrar(o.nombre, `+1 · ${r} ${r === 1 ? 'día' : 'días'} de racha`);
    }
    if (x === 'verObj') { vista.objId = d.id; vista.eo = null; return ir('objetivo'); }
    if (x === 'pendHecho') {
      const p = O.pendientes.find(k => k.id === d.id); if (!p || p.hecho) return;
      p.hecho = true; O.pendHechos[h] = (O.pendHechos[h] || 0) + 1;
      const viejos = Object.keys(O.pendHechos).filter(k => k < sumaDias(h, -60)); viejos.forEach(k => delete O.pendHechos[k]);
      gO(); rerender();
      setTimeout(() => { O.pendientes = O.pendientes.filter(k => k !== p); gO(); rerender(); }, 900);
      return;
    }
    if (x === 'pendEditar') {
      const p = O.pendientes.find(k => k.id === d.id); if (!p || p.hecho) return;
      const r = await pedir({ titulo: 'Mi pendiente', borrar: true, boton: 'Guardar', campos: [
        { name: 'texto', label: '¿Qué tengo que hacer?', value: p.texto },
        { name: 'fecha', label: '¿Qué día?', type: 'date', value: p.fecha || h },
        { name: 'desde', label: 'Desde (me avisa a esta hora)', type: 'time', value: p.desde || '', req: false },
        { name: 'hasta', label: 'Hasta (opcional)', type: 'time', value: p.hasta || '', req: false }] });
      if (!r) return;
      if (r === 'borrar') { const i = O.pendientes.indexOf(p); O.pendientes = O.pendientes.filter(k => k !== p); gO(); deshacer('Pendiente borrado', () => { O.pendientes.splice(i, 0, p); gO(); }); return rerender(); }
      if (r.hasta && !r.desde) { toast('Pon primero la hora de inicio'); return; }
      if (r.hasta && r.hasta <= r.desde) { toast('La hora de fin debe ser después de la de inicio'); return; }
      if (r.desde) await Avisos.permiso(); // sin permiso se guarda igual, solo que no avisa
      Object.assign(p, { texto: r.texto.trim() || p.texto, fecha: r.desde ? (r.fecha || h) : '', desde: r.desde || '', hasta: r.hasta || '' }); gO();
      toast(p.desde ? 'Te aviso a las ' + hora(p.desde) : 'Guardado'); return rerender();
    }
    if (x === 'objNuevo') { vista.no = null; return ir('nuevoObjetivo'); }
    const f = vista.no && (location.hash === '#nuevoObjetivo') ? vista.no : vista.eo;
    if (x === 'obTipo') { f.tipo = d.t; return rerender(); }
    if (x === 'obDia') { f.dias[+d.i] = !f.dias[+d.i]; return rerender(); }
    if (x === 'obCrear' || x === 'obGuardar') {
      if (!f.nombre.trim()) { toast('Escribe tu objetivo'); return; }
      if (f.tipo === 'habito' && !f.dias.some(Boolean)) { toast('Elige al menos un día'); return; }
      if (x === 'obCrear') { O.objetivos.push({ id: uid(), nombre: f.nombre.trim(), tipo: f.tipo, dias: f.dias, fecha: f.fecha || '', progreso: 0, hechos: {}, creado: h, recordar: !!f.recordar, hora: f.hora || '06:00', hasta: f.recordar && f.hasta && f.hasta > (f.hora || '06:00') ? f.hasta : '' }); gO(); vista.no = null; toast('¡Voy por esto!'); return ir('back'); }
      const o = O.objetivos.find(k => k.id === f.id); if (!o) return;
      const antes = o.progreso || 0;
      Object.assign(o, { nombre: f.nombre.trim(), tipo: f.tipo, dias: f.dias, fecha: f.fecha || '', progreso: f.progreso || 0, recordar: !!f.recordar, hora: f.hora || '06:00', hasta: f.recordar && f.hasta && f.hasta > (f.hora || '06:00') ? f.hasta : '' }); gO(); vista.eo = null;
      if (o.tipo === 'largo' && o.progreso >= 100 && antes < 100) return celebrar(o.nombre, '¡Meta grande cumplida!');
      toast('Cambios guardados'); return ir('back');
    }
    if (x === 'obBorrar') {
      const r = await pedir({ titulo: '¿Borro este objetivo?', campos: [], boton: 'Sí, borrar' }); if (!r) return;
      O.objetivos = O.objetivos.filter(k => k.id !== vista.objId); gO(); vista.eo = null; toast('Objetivo borrado'); return ir('back');
    }
    if (x === 'aSeguir') return ir('back');
  }
  function submit(form) {
    if (form.dataset.xform !== 'pend') return;
    const i = document.getElementById('pendTxt'); const t = (i.value || '').trim();
    if (!t) { i.focus(); return; }
    O.pendientes.unshift({ id: uid(), texto: t, hecho: false }); gO(); i.value = '';
    i.blur(); rerender(); setTimeout(() => { const n = document.getElementById('pendTxt'); if (n) n.focus(); }, 50);
  }

  setTimeout(() => Avisos.programar(), 1500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Avisos.programar(); });
  return { P, click, submit, resumen, cumpleDia };
};
