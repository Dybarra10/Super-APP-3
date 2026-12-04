script.js
/* ===== Tiendas 3B · 3B Súper App · script.js ===== */
(() => {
  'use strict';

  /* ---------- Utilidades ---------- */
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt  = n => Number(n).toLocaleString('es-MX');
  const mxn  = n => '$' + Number(n).toLocaleString('es-MX', { maximumFractionDigits: 0 });
  const mxn2 = n => '$' + Number(n).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct  = n => (n * 100).toFixed(1) + '%';
  const r2   = n => Math.round(n * 100) / 100;
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ$ ]/g, ' ').replace(/\s+/g, ' ').trim();
  const digits = s => String(s).replace(/\D/g, '');
  const fmtCel = s => { const d = digits(s); return d.length === 10 ? `${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}` : d; };
  const when = t => new Date(t).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  /* ---------- Reglas del negocio (del Entregable 2 y 3) ---------- */
  const CUPON = 'BIENVENIDA3B', CUPON_VALOR = 30;      // $30 solo en la primera compra
  const MP_BONO = 40, MP_MIN = 300;                    // $40 con Mercado Pago desde $300
  const PTS_CANJE = 500, PTS_VALOR = 25;               // 500 puntos = $25
  const PESOS_POR_PUNTO = 10;                          // 1 punto por cada $10 pagados
  const PTS_REF = 100;                                 // puntos por referida (supuesto de la demo)
  const SALDO_INICIAL = 500;                           // saldo de demostración
  const MODULOS = { despensa: 'Despensa', pagos: 'Pagos y recargas', envios: 'Envíos' };

  const PROD = [
    { id: 'p01', n: 'Arroz 1 kg',               c: 'Abarrotes',        e: '🍚', p: 24.5,  l: 28.9 },
    { id: 'p02', n: 'Frijol negro 900 g',       c: 'Abarrotes',        e: '🫘', p: 38,    l: 43.5 },
    { id: 'p03', n: 'Aceite vegetal 900 ml',    c: 'Abarrotes',        e: '🫒', p: 39.9,  l: 46 },
    { id: 'p04', n: 'Azúcar 1 kg',              c: 'Abarrotes',        e: '🍬', p: 27,    l: 31 },
    { id: 'p05', n: 'Pasta para sopa 200 g',    c: 'Abarrotes',        e: '🍝', p: 8.5,   l: 10.5 },
    { id: 'p06', n: 'Atún en agua 140 g',       c: 'Abarrotes',        e: '🐟', p: 21,    l: 25 },
    { id: 'p07', n: 'Café soluble 100 g',       c: 'Abarrotes',        e: '☕', p: 69,    l: 82 },
    { id: 'p08', n: 'Leche entera 1 L',         c: 'Lácteos y huevo',  e: '🥛', p: 25,    l: 28 },
    { id: 'p09', n: 'Huevo 12 piezas',          c: 'Lácteos y huevo',  e: '🥚', p: 46,    l: 52 },
    { id: 'p10', n: 'Yogurt natural 900 g',     c: 'Lácteos y huevo',  e: '🍶', p: 41,    l: 48 },
    { id: 'p11', n: 'Queso panela 400 g',       c: 'Lácteos y huevo',  e: '🧀', p: 72,    l: 84 },
    { id: 'p12', n: 'Detergente en polvo 1 kg', c: 'Limpieza',         e: '🧺', p: 38,    l: 45 },
    { id: 'p13', n: 'Jabón de barra',           c: 'Limpieza',         e: '🧼', p: 14,    l: 17 },
    { id: 'p14', n: 'Papel higiénico 12 rollos',c: 'Limpieza',         e: '🧻', p: 62,    l: 74 },
    { id: 'p15', n: 'Cloro 1 L',                c: 'Limpieza',         e: '🧴', p: 17,    l: 21 },
    { id: 'p16', n: 'Refresco 2 L',             c: 'Bebidas',          e: '🥤', p: 29,    l: 34 },
    { id: 'p17', n: 'Agua purificada 6 L',      c: 'Bebidas',          e: '💧', p: 24,    l: 28 },
    { id: 'p18', n: 'Jugo de naranja 1 L',      c: 'Bebidas',          e: '🍊', p: 32,    l: 37 },
    { id: 'p19', n: 'Pan de caja grande',       c: 'Panadería',        e: '🍞', p: 38,    l: 44 },
    { id: 'p20', n: 'Galletas surtidas',        c: 'Panadería',        e: '🍪', p: 22,    l: 27 },
    { id: 'p21', n: 'Tortillas de maíz 1 kg',   c: 'Panadería',        e: '🫓', p: 24,    l: 27 },
    { id: 'p22', n: 'Cereal de avena 500 g',    c: 'Abarrotes',        e: '🥣', p: 49,    l: 58 }
  ];
  const CATS = ['Todas', ...new Set(PROD.map(p => p.c))];

  /* ---------- Estado persistente ---------- */
  const KEY = 'tiendas3b_demo_v2';
  let mem = null;
  const qKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate() <= 15 ? 1 : 2}`; };
  const defaults = () => ({
    user: null, saldo: 0, puntos: 0, movs: [], pend: [], cart: {}, compras: 0,
    ahorroTotal: 0, q: { key: qKey(), ahorro: 0, gasto: 0 }, meta: 150,
    modulos: { despensa: false, pagos: false, envios: false },
    mpVinculado: false, referidos: 0, contactos: [], seq: 1
  });
  const load = () => {
    try { const raw = localStorage.getItem(KEY); if (raw) return Object.assign(defaults(), JSON.parse(raw)); } catch (e) { /* sin almacenamiento */ }
    return mem ? Object.assign(defaults(), mem) : defaults();
  };
  let S = load();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { mem = JSON.parse(JSON.stringify(S)); } };
  const syncQuincena = () => { if (!S.q || S.q.key !== qKey()) S.q = { key: qKey(), ahorro: 0, gasto: 0 }; };
  const uid = () => 'm' + (S.seq++);
  syncQuincena();

  /* ---------- Avisos ---------- */
  const toast = (msg, bad = false) => {
    const t = $('#toast'); t.textContent = msg; t.classList.toggle('is-bad', bad); t.classList.add('is-on');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('is-on'), 2800);
  };
  const copy = async (text, ok) => {
    try { await navigator.clipboard.writeText(text); }
    catch { const i = document.createElement('input'); i.value = text; document.body.append(i); i.select(); try { document.execCommand('copy'); } catch (e) { /* nada */ } i.remove(); }
    toast(ok);
  };

  /* ---------- Validación de formularios ---------- */
  const fieldErr = (el, msg) => {
    const box = el.closest('.field'); const e = box && $('.err', box);
    if (e) e.textContent = msg || '';
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  };
  const validCel = v => /^[1-9]\d{9}$/.test(digits(v));
  const validNombre = v => /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]{2,40}$/.test(v.trim());
  const firstName = n => { const f = n.trim().split(/\s+/)[0] || ''; return f.charAt(0).toUpperCase() + f.slice(1).toLowerCase(); };
  const bindCel = el => el.addEventListener('input', () => { const d = digits(el.value).slice(0, 10); el.value = d.length === 10 ? fmtCel(d) : d; });

  /* ---------- Diálogos ---------- */
  const openDlg = d => { if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', ''); };
  const closeDlg = d => { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); };
  $$('dialog').forEach(d => {
    $$('[data-close]', d).forEach(b => b.addEventListener('click', () => closeDlg(d)));
    d.addEventListener('click', e => { if (e.target === d) closeDlg(d); });
  });

  /* ---------- Navegación ---------- */
  const menuBtn = $('#menuBtn'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('#nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });

  const TABS = ['resumen', 'despensa', 'pagos', 'envios', 'monedero'];
  function goTab(name, scroll = true) {
    if (!S.user) { openRegister(); return; }
    if (!TABS.includes(name)) name = 'resumen';
    TABS.forEach(t => {
      const sel = t === name, b = $('#tab-' + t), p = $('#panel-' + t);
      b.setAttribute('aria-selected', sel); b.tabIndex = sel ? 0 : -1; p.hidden = !sel;
    });
    if (scroll) $('#app').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $$('#appTabs [role=tab]').forEach(b => {
    b.addEventListener('click', () => goTab(b.dataset.tab, false));
    b.addEventListener('keydown', e => {
      const i = TABS.indexOf(b.dataset.tab); let n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % TABS.length;
      else if (e.key === 'ArrowLeft') n = (i - 1 + TABS.length) % TABS.length;
      else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = TABS.length - 1;
      if (n !== null) { e.preventDefault(); goTab(TABS[n], false); $('#tab-' + TABS[n]).focus(); }
    });
  });
  $$('[data-go]').forEach(b => b.addEventListener('click', () => goTab(b.dataset.go)));
  $$('[data-open-register]').forEach(b => b.addEventListener('click', () => openRegister()));

  /* ---------- Registro ---------- */
  const regDlg = $('#regDialog'), regForm = $('#regForm');
  bindCel($('#regCel')); bindCel($('#recCel')); bindCel($('#envCel'));
  function openRegister(refPrefill) {
    if (S.user) { goTab('resumen'); return; }
    if (typeof refPrefill === 'string') $('#regRef').value = refPrefill;
    openDlg(regDlg); setTimeout(() => $('#regNombre').focus(), 30);
  }
  const makeRefCode = (nombre, cel) => {
    const base = (norm(nombre).replace(/[^a-z]/g, '').toUpperCase() + 'XXXX').slice(0, 4);
    const n = digits(cel).split('').reduce((a, d, i) => a + (+d + 1) * (i + 3), 0) % 1000;
    return base + String(n).padStart(3, '0');
  };
  regForm.addEventListener('submit', e => {
    e.preventDefault();
    const nombre = $('#regNombre'), cel = $('#regCel'), ref = $('#regRef'), priv = $('#regPriv');
    let ok = true;
    ok = fieldErr(nombre, !nombre.value.trim() ? 'Escribe tu nombre.' : !validNombre(nombre.value) ? 'Usa solo letras (2 a 40 caracteres).' : '') && ok;
    ok = fieldErr(cel, !digits(cel.value) ? 'Escribe tu número celular.' : !validCel(cel.value) ? 'Debe tener 10 dígitos y no empezar con 0.' : '') && ok;
    const refV = ref.value.trim().toUpperCase();
    const mine = validNombre(nombre.value) && validCel(cel.value) ? makeRefCode(nombre.value, cel.value) : '';
    ok = fieldErr(ref, refV && !/^[A-Z]{4}\d{3}$/.test(refV) ? 'El código tiene 4 letras y 3 números (ej. DANI482).' : refV && refV === mine ? 'No puedes usar tu propio código.' : '') && ok;
    const pe = $('#errPriv');
    pe.textContent = priv.checked ? '' : 'Debes aceptar el aviso de privacidad para continuar.';
    priv.setAttribute('aria-invalid', !priv.checked); ok = priv.checked && ok;
    if (!ok) { const first = $('[aria-invalid="true"]', regForm); if (first) first.focus(); return; }

    S = defaults();
    S.user = { nombre: nombre.value.trim(), celular: digits(cel.value), ref: makeRefCode(nombre.value, cel.value), desde: Date.now(), invitoPor: refV || '' };
    S.saldo = SALDO_INICIAL;
    S.movs.unshift({ id: uid(), f: Date.now(), tipo: 'bono', desc: 'Saldo de bienvenida (demostración)', monto: SALDO_INICIAL, metodo: 'monedero', pts: 0 });
    if (refV) { S.puntos += PTS_REF; S.movs.unshift({ id: uid(), f: Date.now(), tipo: 'puntos', desc: `Puntos por usar el código ${refV}`, monto: 0, metodo: 'puntos', pts: PTS_REF }); }
    persist(); regForm.reset(); $$('[aria-invalid]', regForm).forEach(i => i.removeAttribute('aria-invalid'));
    closeDlg(regDlg); renderAll(); goTab('resumen');
    toast(`¡Listo, ${firstName(S.user.nombre)}! Cuenta creada. Tienes ${mxn(SALDO_INICIAL)} de demostración.`);
  });
  $('#userChip').addEventListener('click', () => S.user ? goTab('resumen') : openRegister());
  $('#btnDescargar').addEventListener('click', () => S.user ? goTab('resumen') : openRegister());

  /* ---------- Cupón y copiar ---------- */
  $('#copyCoupon').addEventListener('click', () => copy(CUPON, `Cupón ${CUPON} copiado ✓`));
  $('#copyRefCode').addEventListener('click', () => S.user && copy(S.user.ref, 'Código copiado ✓'));
  $('#copyRef').addEventListener('click', () => copy($('#refLink').value, 'Enlace copiado ✓'));

  /* ---------- Motor de operaciones ---------- */
  const requireUser = () => { if (S.user) return true; toast('Regístrate primero para usar la app.', true); openRegister(); return false; };
  const genCode = () => { let c; do { c = '3B-' + Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0'); } while (S.pend.some(p => p.code === c)); return c; };
  const METODO = { monedero: 'Monedero 3B', mp: 'Mercado Pago', efectivo: 'Efectivo en tienda', puntos: 'Puntos' };

  // Registra una operación ya cobrada (monedero, Mercado Pago o efectivo ya pagado).
  function settle(op, metodo) {
    syncQuincena();
    if (op.tipo === 'carga') S.saldo = r2(S.saldo + op.monto);
    else if (metodo === 'monedero') S.saldo = r2(S.saldo - op.monto);
    if (op.modulo) S.modulos[op.modulo] = true;
    const gana = ['compra', 'servicio', 'recarga'].includes(op.tipo);
    const pts = gana ? Math.floor(op.monto / PESOS_POR_PUNTO) : 0;
    S.puntos += pts;
    if (gana) S.q.gasto = r2(S.q.gasto + op.monto);
    if (op.ahorro) { S.q.ahorro = r2(S.q.ahorro + op.ahorro); S.ahorroTotal = r2(S.ahorroTotal + op.ahorro); }
    S.movs.unshift({ id: uid(), f: Date.now(), tipo: op.tipo, desc: op.desc, monto: op.tipo === 'carga' ? op.monto : -op.monto, metodo, pts, ahorro: op.ahorro || 0 });
    S.movs = S.movs.slice(0, 60);
  }
  function createPending(op) {
    const p = Object.assign({}, op, { id: uid(), code: genCode(), f: Date.now() });
    S.pend.unshift(p); return p;
  }
  function showCode(p) {
    $('#codeDesc').textContent = p.desc;
    $('#codeValue').textContent = p.code;
    $('#codeAmount').textContent = mxn2(p.monto);
    $('#codeDialog').dataset.id = p.id;
    openDlg($('#codeDialog'));
  }
  function completePending(id) {
    const i = S.pend.findIndex(p => p.id === id); if (i < 0) return;
    const p = S.pend[i]; S.pend.splice(i, 1);
    settle(p, 'efectivo'); persist(); renderAll(); toast(`Pago en tienda confirmado: ${p.desc} ✓`);
  }
  function cancelPending(id) {
    const i = S.pend.findIndex(p => p.id === id); if (i < 0) return;
    const p = S.pend[i]; S.pend.splice(i, 1);
    if (p.tipo === 'compra') S.compras = Math.max(0, S.compras - 1);
    persist(); renderAll(); toast('Código cancelado.');
  }
  $('#codeCopy').addEventListener('click', () => copy($('#codeValue').textContent, 'Código copiado ✓'));
  $('#codeSim').addEventListener('click', () => { const id = $('#codeDialog').dataset.id; closeDlg($('#codeDialog')); completePending(id); });

  // Ejecuta una operación con la forma de pago elegida.
  // Devuelve true si se realizó. Muestra el error en el campo indicado cuando falta saldo.
  function run(op, metodo, errEl) {
    if (metodo === 'monedero' && op.tipo !== 'carga' && op.monto > S.saldo + 1e-9) {
      const msg = `Saldo insuficiente: tienes ${mxn2(S.saldo)} y necesitas ${mxn2(op.monto)}.`;
      if (errEl) fieldErr(errEl, msg); toast(msg, true); return false;
    }
    if (metodo === 'mp' && !S.mpVinculado) { toast('Primero vincula tu cuenta de Mercado Pago.', true); return false; }
    if (metodo === 'efectivo') {
      const p = createPending(op); persist(); renderAll(); showCode(p); return true;
    }
    settle(op, metodo); persist(); renderAll(); return true;
  }

  /* ---------- Despensa ---------- */
  let catSel = 'Todas', cuponAplicado = false, cuponMsg = { t: '', k: '' };
  $('#pCats').innerHTML = CATS.map(c => `<button type="button" class="pill" data-cat="${esc(c)}" aria-pressed="${c === 'Todas'}">${esc(c)}</button>`).join('');
  $('#pCats').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    catSel = b.dataset.cat; $$('#pCats .pill').forEach(x => x.setAttribute('aria-pressed', x === b)); renderCatalog();
  });
  $('#pSearch').addEventListener('input', renderCatalog);

  function renderCatalog() {
    const q = norm($('#pSearch').value);
    const list = PROD.filter(p => (catSel === 'Todas' || p.c === catSel) && (!q || norm(p.n + ' ' + p.c).includes(q)));
    $('#pCount').textContent = list.length ? `${list.length} producto${list.length === 1 ? '' : 's'}` : 'No encontramos productos con esa búsqueda.';
    $('#pGrid').innerHTML = list.map(p => {
      const qty = S.cart[p.id] || 0;
      return `<article class="prod"><div class="prod__emoji" aria-hidden="true">${p.e}</div><h4>${esc(p.n)}</h4>
        <div class="prod__price">${mxn2(p.p)}</div>
        <div class="prod__lider">Marca líder ${mxn2(p.l)}</div>
        <div class="prod__save">Ahorras ${mxn2(p.l - p.p)}</div>
        ${qty ? `<div class="qty"><button type="button" data-act="sub" data-id="${p.id}" aria-label="Quitar uno de ${esc(p.n)}">−</button><span aria-live="polite">${qty}</span><button type="button" data-act="add" data-id="${p.id}" aria-label="Agregar uno de ${esc(p.n)}">+</button></div>`
              : `<button type="button" class="btn btn--small" data-act="add" data-id="${p.id}" aria-label="Agregar ${esc(p.n)} a la canasta">Agregar</button>`}
      </article>`;
    }).join('');
  }
  const cartChange = (id, d) => {
    const q = (S.cart[id] || 0) + d;
    if (q <= 0) delete S.cart[id]; else S.cart[id] = Math.min(q, 20);
    persist(); renderCatalog(); renderCart();
  };
  $('#pGrid').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) cartChange(b.dataset.id, b.dataset.act === 'add' ? 1 : -1); });
  $('#cartLines').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) cartChange(b.dataset.id, b.dataset.act === 'add' ? 1 : -1); });

  function quote() {
    const method = $('#payMethod').value;
    let subtotal = 0, ahorroMarca = 0, items = 0;
    for (const [id, q] of Object.entries(S.cart)) {
      const p = PROD.find(x => x.id === id); if (!p) continue;
      subtotal += p.p * q; ahorroMarca += (p.l - p.p) * q; items += q;
    }
    subtotal = r2(subtotal); ahorroMarca = r2(ahorroMarca);
    const cupon = cuponAplicado && S.compras === 0 && subtotal >= CUPON_VALOR ? CUPON_VALOR : 0;
    const mp = method === 'mp' && subtotal >= MP_MIN ? MP_BONO : 0;
    const total = Math.max(0, r2(subtotal - cupon - mp));
    return { method, subtotal, ahorroMarca, items, cupon, mp, total, ahorro: r2(ahorroMarca + cupon + mp) };
  }
  function renderCart() {
    const Q = quote();
    $('#cartCount').textContent = Q.items;
    const lines = Object.entries(S.cart).map(([id, q]) => {
      const p = PROD.find(x => x.id === id); if (!p) return '';
      return `<div class="line"><b>${p.e} ${esc(p.n)}</b><span>${mxn2(p.p * q)}</span>
        <span class="line__qty"><button type="button" data-act="sub" data-id="${id}" aria-label="Quitar uno de ${esc(p.n)}">−</button>${q}<button type="button" data-act="add" data-id="${id}" aria-label="Agregar uno de ${esc(p.n)}">+</button></span><span></span></div>`;
    }).join('');
    $('#cartLines').innerHTML = lines || '<p class="empty">Tu canasta está vacía. Agrega productos del catálogo.</p>';
    const row = (k, v, cls = '') => `<div class="${cls}"><dt>${k}</dt><dd>${v}</dd></div>`;
    $('#cartTotals').innerHTML =
      row('Subtotal', mxn2(Q.subtotal)) +
      (Q.cupon ? row(`Cupón ${CUPON}`, '−' + mxn2(Q.cupon)) : '') +
      (Q.mp ? row('Bonificación Mercado Pago', '−' + mxn2(Q.mp)) : '') +
      row('Total a pagar', mxn2(Q.total), 'tot') +
      row('Ahorro vs. marca líder', mxn2(Q.ahorroMarca), 'sav') +
      (Q.cupon || Q.mp ? row('Ahorro total con descuentos', mxn2(Q.ahorro), 'sav') : '');
    // mensaje de cupón
    const m = $('#cuponMsg');
    if (cuponAplicado) {
      if (S.compras > 0) { m.textContent = 'El cupón solo aplica en tu primera compra.'; m.className = 'msg-line bad'; }
      else if (Q.subtotal < CUPON_VALOR) { m.textContent = `Cupón guardado: aplica con una compra mínima de ${mxn(CUPON_VALOR)}.`; m.className = 'msg-line'; }
      else { m.textContent = `Cupón aplicado: −${mxn(CUPON_VALOR)} ✓`; m.className = 'msg-line ok'; }
    } else { m.textContent = cuponMsg.t; m.className = 'msg-line ' + cuponMsg.k; }
    // advertencia MP
    $('#mpWarn').hidden = !(Q.method === 'mp' && !S.mpVinculado);
    $('#btnPagarCompra').disabled = Q.items === 0;
  }
  $('#payMethod').addEventListener('change', renderCart);
  $('#cuponForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#cuponInput').value.trim().toUpperCase();
    if (!v) { cuponMsg = { t: 'Escribe un código de cupón.', k: 'bad' }; cuponAplicado = false; }
    else if (v !== CUPON) { cuponMsg = { t: 'Ese cupón no es válido.', k: 'bad' }; cuponAplicado = false; }
    else if (S.compras > 0) { cuponMsg = { t: 'El cupón solo aplica en tu primera compra.', k: 'bad' }; cuponAplicado = false; }
    else { cuponAplicado = true; cuponMsg = { t: '', k: '' }; }
    renderCart();
  });
  $('#btnVaciar').addEventListener('click', () => { S.cart = {}; persist(); renderCatalog(); renderCart(); });
  $('#mpWarnBtn').addEventListener('click', linkMp);
  $('#btnPagarCompra').addEventListener('click', () => {
    if (!requireUser()) return;
    const Q = quote(); if (!Q.items) return;
    const desc = `Compra de despensa (${Q.items} producto${Q.items === 1 ? '' : 's'})`;
    const op = { tipo: 'compra', modulo: 'despensa', desc, monto: Q.total, ahorro: Q.ahorro, cupon: !!Q.cupon };
    if (Q.total === 0) { toast('El total no puede ser $0. Agrega más productos.', true); return; }
    const ok = run(op, Q.method, null);
    if (ok) {
      S.compras += 1; S.cart = {}; cuponAplicado = false; cuponMsg = { t: '', k: '' }; $('#cuponInput').value = '';
      persist(); renderAll();
      if (Q.method !== 'efectivo') toast(`Compra pagada: ${mxn2(Q.total)}. Ahorraste ${mxn2(Q.ahorro)} 🎉`);
    }
  });

  /* ---------- Pagos y recargas ---------- */
  $('#svcForm').addEventListener('submit', e => {
    e.preventDefault(); if (!requireUser()) return;
    const ref = $('#svcRef'), monto = $('#svcMonto');
    const rd = digits(ref.value), m = parseFloat(monto.value);
    let ok = true;
    ok = fieldErr(ref, !rd ? 'Escribe la referencia del recibo.' : rd.length < 8 || rd.length > 22 ? 'La referencia debe tener entre 8 y 22 dígitos.' : '') && ok;
    ok = fieldErr(monto, isNaN(m) ? 'Escribe el monto.' : m < 20 ? 'El monto mínimo es $20.' : m > 5000 ? 'El monto máximo es $5,000.' : '') && ok;
    if (!ok) { $('[aria-invalid="true"]', $('#svcForm')).focus(); return; }
    const op = { tipo: 'servicio', modulo: 'pagos', desc: `Pago de ${$('#svcTipo').value} (ref. ···${rd.slice(-4)})`, monto: r2(m) };
    const metodo = $('#svcMetodo').value;
    if (run(op, metodo, monto)) { $('#svcForm').reset(); if (metodo === 'monedero') toast(`Pago de servicio realizado: ${mxn2(op.monto)} ✓`); }
  });
  $('#recForm').addEventListener('submit', e => {
    e.preventDefault(); if (!requireUser()) return;
    const cel = $('#recCel');
    if (!fieldErr(cel, !digits(cel.value) ? 'Escribe el celular a recargar.' : !validCel(cel.value) ? 'Debe tener 10 dígitos y no empezar con 0.' : '')) { cel.focus(); return; }
    const monto = +$('#recMonto').value;
    const op = { tipo: 'recarga', modulo: 'pagos', desc: `Recarga ${$('#recOp').value} · ${fmtCel(cel.value)}`, monto };
    const metodo = $('#recMetodo').value;
    if (run(op, metodo, cel)) { if (metodo === 'monedero') toast(`Recarga de ${mxn2(monto)} realizada ✓`); }
  });

  /* ---------- Envíos ---------- */
  function renderContactos() {
    $('#envContactos').innerHTML = S.contactos.map(c => `<button type="button" class="pill" data-cel="${c}">${fmtCel(c)}</button>`).join('');
    $('#envContactosVacio').hidden = S.contactos.length > 0;
  }
  $('#envContactos').addEventListener('click', e => { const b = e.target.closest('[data-cel]'); if (b) { $('#envCel').value = fmtCel(b.dataset.cel); $('#envMonto').focus(); } });
  $('#envForm').addEventListener('submit', e => {
    e.preventDefault(); if (!requireUser()) return;
    const cel = $('#envCel'), monto = $('#envMonto'); const m = parseFloat(monto.value);
    let ok = true;
    ok = fieldErr(cel, !digits(cel.value) ? 'Escribe el celular de quien recibe.' : !validCel(cel.value) ? 'Debe tener 10 dígitos y no empezar con 0.' : digits(cel.value) === S.user.celular ? 'No puedes enviarte dinero a tu mismo número.' : '') && ok;
    ok = fieldErr(monto, isNaN(m) ? 'Escribe el monto.' : m < 10 ? 'El monto mínimo es $10.' : m > 3000 ? 'El monto máximo es $3,000.' : '') && ok;
    if (!ok) { $('[aria-invalid="true"]', $('#envForm')).focus(); return; }
    const concepto = $('#envConcepto').value.trim();
    const op = { tipo: 'envio', modulo: 'envios', desc: `Envío a ${fmtCel(cel.value)}${concepto ? ' · ' + concepto : ''}`, monto: r2(m) };
    const metodo = $('#envMetodo').value, d = digits(cel.value);
    if (run(op, metodo, monto)) {
      S.contactos = [d, ...S.contactos.filter(c => c !== d)].slice(0, 4); persist(); renderContactos();
      $('#envForm').reset();
      if (metodo === 'monedero') toast(`Enviaste ${mxn2(op.monto)} a ${fmtCel(d)} ✓`);
    }
  });

  /* ---------- Monedero y puntos ---------- */
  $('#btnCanje').addEventListener('click', () => {
    if (!requireUser()) return;
    if (S.puntos < PTS_CANJE) { toast(`Necesitas ${PTS_CANJE} puntos. Te faltan ${PTS_CANJE - S.puntos}.`, true); return; }
    S.puntos -= PTS_CANJE; S.saldo = r2(S.saldo + PTS_VALOR);
    S.movs.unshift({ id: uid(), f: Date.now(), tipo: 'canje', desc: `Canje de ${PTS_CANJE} puntos`, monto: PTS_VALOR, metodo: 'puntos', pts: -PTS_CANJE });
    persist(); renderAll(); toast(`Canjeaste ${PTS_CANJE} puntos por ${mxn(PTS_VALOR)} ✓`);
  });
  $('#cargaForm').addEventListener('submit', e => {
    e.preventDefault(); if (!requireUser()) return;
    const el = $('#cargaMonto'); const m = parseFloat(el.value);
    if (!fieldErr(el, isNaN(m) ? 'Escribe el monto.' : m < 20 ? 'El monto mínimo es $20.' : m > 5000 ? 'El monto máximo es $5,000.' : '')) { el.focus(); return; }
    const metodo = $('#cargaMetodo').value;
    const op = { tipo: 'carga', modulo: null, desc: `Carga de monedero (${METODO[metodo]})`, monto: r2(m) };
    if (run(op, metodo, el)) { $('#cargaForm').reset(); if (metodo === 'mp') toast(`Cargaste ${mxn2(op.monto)} a tu monedero ✓`); }
  });
  const pendHTML = () => S.pend.length ? S.pend.map(p => `
    <div class="item"><div class="item__main"><b>${esc(p.desc)}</b><small>Código ${esc(p.code)} · ${when(p.f)}</small></div>
    <div class="item__btns"><span class="item__amt">${mxn2(p.monto)}</span>
      <button type="button" class="btn btn--small" data-pend-pay="${p.id}">Simular pago</button>
      <button type="button" class="linklike" data-pend-show="${p.id}">Ver código</button>
      <button type="button" class="linklike" data-pend-cancel="${p.id}">Cancelar</button></div></div>`).join('')
    : '<p class="empty">No tienes códigos pendientes.</p>';
  const movHTML = list => list.length ? list.map(m => {
    const pos = m.monto > 0 || (m.tipo === 'canje');
    const amt = m.tipo === 'puntos' ? `+${m.pts} pts` : (m.monto > 0 ? '+' : '−') + mxn2(Math.abs(m.monto));
    const extra = [METODO[m.metodo] || '', m.pts > 0 && m.tipo !== 'puntos' ? `+${m.pts} pts` : '', m.ahorro ? `ahorro ${mxn2(m.ahorro)}` : ''].filter(Boolean).join(' · ');
    return `<div class="item"><div class="item__main"><b>${esc(m.desc)}</b><small>${when(m.f)} · ${esc(extra)}</small></div><span class="item__amt ${pos ? 'pos' : 'neg'}">${amt}</span></div>`;
  }).join('') : '<p class="empty">Aún no tienes movimientos.</p>';
  document.addEventListener('click', e => {
    const pay = e.target.closest('[data-pend-pay]'), show = e.target.closest('[data-pend-show]'), can = e.target.closest('[data-pend-cancel]');
    if (pay) completePending(pay.dataset.pendPay);
    else if (show) { const p = S.pend.find(x => x.id === show.dataset.pendShow); if (p) showCode(p); }
    else if (can) cancelPending(can.dataset.pendCancel);
  });

  /* ---------- Mercado Pago ---------- */
  function linkMp() {
    if (!requireUser()) return;
    S.mpVinculado = !S.mpVinculado; persist(); renderAll();
    toast(S.mpVinculado ? 'Mercado Pago vinculado (simulado) ✓' : 'Mercado Pago desvinculado.');
  }
  $('#btnMpLink').addEventListener('click', linkMp);
  function renderMp() {
    const v = Math.max(0, parseFloat($('#mpMonto').value) || 0);
    const bono = v >= MP_MIN ? MP_BONO : 0, tot = Math.max(0, v - bono);
    $('#mpOut').innerHTML = `<div><span>Compra</span><b>${mxn2(v)}</b></div>
      <div><span>Bonificación Mercado Pago</span><b>${bono ? '−' + mxn2(bono) : '$0.00'}</b></div>
      <div class="tot"><span>Pagas</span><b>${mxn2(tot)}</b></div>
      <p class="muted">${bono ? '¡Aplica la bonificación!' : `Te faltan ${mxn2(MP_MIN - v)} para la bonificación de ${mxn(MP_BONO)}.`}</p>`;
    $('#btnMpLink').textContent = S.mpVinculado ? 'Desvincular Mercado Pago' : 'Vincular Mercado Pago (simulado)';
    $('#mpStatus').textContent = S.mpVinculado ? 'Vinculada ✓' : 'Sin vincular';
  }
  $('#mpMonto').addEventListener('input', renderMp);

  /* ---------- Ahorro y meta quincenal ---------- */
  const gasto = $('#gasto'), serv = $('#servicios');
  let ahorroCalc = 0;
  function animateNumber(el, to) {
    const from = +el.dataset.v || 0, t0 = performance.now(), dur = 350; el.dataset.v = to;
    const step = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = mxn(from + (to - from) * k); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function calc() {
    const g = +gasto.value, s = +serv.value;
    $('#gastoVal').textContent = mxn(g); $('#serviciosVal').textContent = s;
    ahorroCalc = g * 2 * 0.06 + s * 15; animateNumber($('#ahorroMes'), ahorroCalc);
  }
  gasto.addEventListener('input', calc); serv.addEventListener('input', calc);
  $('#btnUsarMeta').addEventListener('click', () => {
    if (!requireUser()) return;
    S.meta = Math.max(20, Math.round(ahorroCalc / 2 / 10) * 10); persist(); renderAll();
    toast(`Tu meta quincenal ahora es ${mxn(S.meta)} ✓`);
  });
  $('#btnGuardarMeta').addEventListener('click', () => {
    const v = parseInt($('#metaInput').value, 10);
    if (isNaN(v) || v < 20 || v > 2000) { toast('La meta debe estar entre $20 y $2,000.', true); return; }
    S.meta = v; persist(); renderAll(); toast(`Meta guardada: ${mxn(v)} ✓`);
  });

  /* ---------- Referidos ---------- */
  $('#btnSimRef').addEventListener('click', () => {
    if (!requireUser()) return;
    S.referidos += 1; S.puntos += PTS_REF;
    S.movs.unshift({ id: uid(), f: Date.now(), tipo: 'puntos', desc: 'Referida: primera transacción de una vecina (simulado)', monto: 0, metodo: 'puntos', pts: PTS_REF });
    persist(); renderAll(); toast(`¡Una vecina hizo su primera transacción! +${PTS_REF} puntos 🤝`);
  });

  /* ---------- Reiniciar ---------- */
  $('#btnReset').addEventListener('click', () => {
    if (!confirm('¿Reiniciar la demostración? Se borrarán tu cuenta, saldo, puntos y movimientos de este navegador.')) return;
    try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
    mem = null; S = defaults(); cuponAplicado = false; cuponMsg = { t: '', k: '' };
    $('#cuponInput').value = ''; renderAll(); goTabSafe(); toast('Demostración reiniciada.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  function goTabSafe() { TABS.forEach((t, i) => { $('#tab-' + t).setAttribute('aria-selected', i === 0); $('#tab-' + t).tabIndex = i === 0 ? 0 : -1; $('#panel-' + t).hidden = i !== 0; }); }

  /* ---------- Render general ---------- */
  function renderAll() {
    syncQuincena();
    const u = S.user, n = u ? firstName(u.nombre) : '';
    $('#greeting').textContent = u ? `Hola, ${n} 👋 Tu despensa inteligente te espera` : 'Hola 👋 Tu despensa inteligente te espera';
    $('#userChip').textContent = u ? `Hola, ${n}` : 'Ingresar';
    $('#userChip').setAttribute('aria-label', u ? `Cuenta de ${u.nombre}. Ir a mi app` : 'Ingresar o registrarme');
    $('#btnDescargar').textContent = u ? 'Ir a mi app' : 'Descargar y registrarme';
    $('#appLocked').hidden = !!u; $('#appMain').hidden = !u;
    $('#appSub').textContent = u ? `Hola, ${n}. Todo es una simulación con fines académicos: no se hace ningún cargo real.` : 'Regístrate para usar la despensa, los pagos, los envíos y tu monedero. Todo es una simulación con fines académicos.';
    $('#refLocked').hidden = !!u; $('#refMain').hidden = !u;
    $('#metaBox').hidden = !u;
    if (u) {
      $('#refCode').textContent = u.ref;
      $('#refLink').value = location.origin.startsWith('http') ? `${location.origin}${location.pathname}?ref=${u.ref}` : `https://tiendas3b.example/?ref=${u.ref}`;
      $('#refCount').textContent = S.referidos;
    }
    // resumen
    const avance = S.meta ? Math.min(100, Math.round(S.q.ahorro / S.meta * 100)) : 0;
    $('#resSaldo').textContent = mxn2(S.saldo); $('#monSaldo').textContent = mxn2(S.saldo);
    $('#resPuntos').textContent = fmt(S.puntos); $('#monPuntos').textContent = fmt(S.puntos);
    $('#resPuntosVal').textContent = `≈ ${mxn(Math.floor(S.puntos / PTS_CANJE) * PTS_VALOR)} en canje`;
    $('#resAhorro').textContent = mxn2(S.q.ahorro); $('#resMeta').textContent = `Meta ${mxn(S.meta)} · ${avance}%`;
    $('#resBar').style.width = avance + '%'; $('#resBarWrap').setAttribute('aria-valuenow', avance);
    $('#metaBar').style.width = avance + '%'; $('#metaBarWrap').setAttribute('aria-valuenow', avance);
    $('#metaInput').value = S.meta;
    $('#metaTxt').textContent = `Llevas ${mxn2(S.q.ahorro)} ahorrados esta quincena de ${mxn(S.meta)}${avance >= 100 ? ' · ¡Meta cumplida! 🎉' : ''}.`;
    const usados = Object.values(S.modulos).filter(Boolean).length;
    $('#resModN').textContent = `${usados} de 3`;
    $('#resModulos').innerHTML = `<span class="mods">${Object.entries(MODULOS).map(([k, v]) => `<span class="mod ${S.modulos[k] ? 'on' : ''}">${S.modulos[k] ? '✓ ' : ''}${v}</span>`).join('')}</span>`;
    $('#resPend').innerHTML = pendHTML(); $('#monPend').innerHTML = pendHTML();
    $('#resRecientes').innerHTML = movHTML(S.movs.slice(0, 4));
    $('#monMovs').innerHTML = movHTML(S.movs.slice(0, 20));
    $('#btnCanje').disabled = S.puntos < PTS_CANJE;
    renderCatalog(); renderCart(); renderContactos(); renderMp();
  }

  /* =====================================================================
     RESULTADOS DE CAMPAÑA (datos ficticios del Entregable 3 · 90 días)
     ===================================================================== */
  const DATA = {
    total: { inversion: 4205800, descargas: 286935, activacion: 0.398, costo: 36.81, retencion: 0.237, multimodulo: 0.284,
             clics: 1255962, fichas: 1027285, registros: 209629, transacciones: 114250, regresan: 27087 },
    canales: [
      { nombre: 'Instagram',            inversion: 1309900, descargas: 95536, costo: 37.92, activacion: 0.362, retencion: 0.223, multimodulo: 0.258, ctr: 0.012 },
      { nombre: 'TikTok',               inversion: 986700,  descargas: 70404, costo: 49.41, activacion: 0.284, retencion: 0.149, multimodulo: 0.192, ctr: 0.009 },
      { nombre: 'Facebook',             inversion: 757100,  descargas: 50363, costo: 43.93, activacion: 0.342, retencion: 0.219, multimodulo: 0.298, ctr: 0.008 },
      { nombre: 'Correo electrónico',   inversion: 95700,   descargas: 15944, costo: 11.66, activacion: 0.515, retencion: 0.312, multimodulo: 0.383, ctr: 0.022 },
      { nombre: 'Alianza Mercado Pago', inversion: 1056400, descargas: 54688, costo: 30.80, activacion: 0.627, retencion: 0.294, multimodulo: 0.333, ctr: 0.020 }
    ]
  };
  const T = DATA.total;
  const status = (v, meta, lower = false) => { const r = lower ? meta / v : v / meta; return r >= 1 ? ['Cumple', 'ok'] : r >= 0.9 ? ['Cerca', 'warn'] : ['Por debajo', 'bad']; };
  const kpis = [
    { l: 'Inversión total', v: mxn(T.inversion), m: 'Cifra simulada en MXN' },
    { l: 'Descargas', v: fmt(T.descargas), m: 'Meta 300,000', s: status(T.descargas, 300000) },
    { l: 'Activación', v: pct(T.activacion), m: 'Meta 40%', s: status(T.activacion, 0.40) },
    { l: 'Costo 1.ª transacción', v: mxn2(T.costo), m: 'Meta ≤ $40', s: status(T.costo, 40, true) },
    { l: 'Retención quincenal', v: pct(T.retencion), m: 'Meta 25%', s: status(T.retencion, 0.25) },
    { l: 'Uso multimódulo', v: pct(T.multimodulo), m: 'Meta 30%', s: status(T.multimodulo, 0.30) }
  ];
  $('#kpis').innerHTML = kpis.map(k => `<div class="kpi"><div class="kpi__label">${k.l}</div><div class="kpi__value">${k.v}</div><div class="kpi__meta">${k.m}</div>${k.s ? `<span class="badge badge--${k.s[1]}">${k.s[0]}</span>` : ''}</div>`).join('');

  const barRow = (label, text, ratio, dark) => `<div class="bar"><div class="bar__top"><span>${label}</span><span>${text}</span></div><div class="bar__track"><div class="bar__fill ${dark ? 'is-dark' : ''}" data-w="${(ratio * 100).toFixed(1)}"></div></div></div>`;
  const growBars = scope => requestAnimationFrame(() => requestAnimationFrame(() => $$('.bar__fill', $(scope)).forEach(b => b.style.width = b.dataset.w + '%')));
  const funnel = [['Clics', T.clics], ['Visitas a la ficha', T.fichas], ['Descargas', T.descargas], ['Registros', T.registros], ['Primera transacción', T.transacciones], ['Regresan en la quincena', T.regresan]];
  $('#funnel').innerHTML = funnel.map(([l, v], i) => barRow(l, fmt(v), v / T.clics, i === funnel.length - 1)).join('');

  const METRICS = {
    descargas:  { title: 'Descargas por canal',           get: c => c.descargas,  txt: fmt,  max: 100000, best: 'max' },
    costo:      { title: 'Costo por primera transacción', get: c => c.costo,      txt: mxn2, max: 55,     best: 'min' },
    activacion: { title: 'Activación por canal',          get: c => c.activacion, txt: pct,  max: 0.7,    best: 'max' },
    retencion:  { title: 'Retención quincenal por canal', get: c => c.retencion,  txt: pct,  max: 0.35,   best: 'max' }
  };
  function renderChannels(key) {
    const m = METRICS[key], vals = DATA.canales.map(m.get);
    const best = m.best === 'max' ? Math.max(...vals) : Math.min(...vals);
    $('#channelTitle').textContent = m.title;
    $('#channels').innerHTML = DATA.canales.map(c => { const v = m.get(c); return barRow(esc(c.nombre) + (v === best ? ' ★' : ''), m.txt(v), v / m.max, v !== best); }).join('');
    growBars('#channels');
  }
  $$('#channelTabs .tab').forEach(t => t.addEventListener('click', () => {
    $$('#channelTabs .tab').forEach(x => { x.classList.remove('is-active'); x.setAttribute('aria-pressed', 'false'); });
    t.classList.add('is-active'); t.setAttribute('aria-pressed', 'true'); renderChannels(t.dataset.metric);
  }));
  renderChannels('descargas');
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { growBars('#funnel'); io.disconnect(); } }), { threshold: .2 }) : null;
  io ? io.observe($('#funnel')) : growBars('#funnel');

  // tabla ordenable
  const COLS = [
    { k: 'nombre', l: 'Canal', f: v => esc(v) }, { k: 'inversion', l: 'Inversión', f: mxn }, { k: 'descargas', l: 'Descargas', f: fmt },
    { k: 'ctr', l: 'CTR', f: pct }, { k: 'activacion', l: 'Activación', f: pct }, { k: 'costo', l: 'Costo 1.ª trans.', f: mxn2 },
    { k: 'retencion', l: 'Retención', f: pct }, { k: 'multimodulo', l: 'Multimódulo', f: pct }
  ];
  let sortK = 'descargas', sortDir = -1;
  function renderTable() {
    const rows = [...DATA.canales].sort((a, b) => typeof a[sortK] === 'string' ? sortDir * a[sortK].localeCompare(b[sortK], 'es') : sortDir * (a[sortK] - b[sortK]));
    $('#chanTable thead').innerHTML = '<tr>' + COLS.map(c => `<th scope="col" aria-sort="${c.k === sortK ? (sortDir > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-sort="${c.k}">${c.l}</button></th>`).join('') + '</tr>';
    $('#chanTable tbody').innerHTML = rows.map(r => '<tr>' + COLS.map(c => `<td>${c.f(r[c.k])}</td>`).join('') + '</tr>').join('');
  }
  $('#chanTable').addEventListener('click', e => {
    const b = e.target.closest('[data-sort]'); if (!b) return;
    sortDir = sortK === b.dataset.sort ? -sortDir : (b.dataset.sort === 'nombre' || b.dataset.sort === 'costo' ? 1 : -1); sortK = b.dataset.sort; renderTable();
    $(`[data-sort="${sortK}"]`).focus();
  });
  renderTable();

  /* =====================================================================
     CHATBOT · 3B Asistente (reglas por intención, sin servidor)
     ===================================================================== */
  const chat = $('#chat'), fab = $('#chatFab'), log = $('#chatLog'), input = $('#chatInput');
  const needUser = { r: 'Para eso primero necesitas tu cuenta 😊 Solo toma un minuto: nombre y celular.', actions: [{ t: 'Registrarme', fn: () => openRegister() }] };
  const INTENTS = [
    { id: 'saludo', k: ['hola', 'buenas', 'buenos dias', 'buenas tardes', 'buenas noches', 'que tal', 'hey'],
      r: () => S.user ? `¡Hola, ${firstName(S.user.nombre)}! 👋 ¿En qué te ayudo hoy?` : '¡Hola! 👋 Soy 3B Asistente. Te ayudo con el registro, tu cupón, pagos, Mercado Pago y más.' },
    { id: 'registro', k: ['registro', 'registrar', 'registrarme', 'crear cuenta', 'cuenta', 'inscribir', 'celular', 'descargar', 'descarga', 'instalar'],
      r: () => S.user ? `Ya tienes cuenta, ${firstName(S.user.nombre)} ✅ Entra a “Mi app” para usar tus módulos.` : 'Regístrate con tu nombre y tu celular de 10 dígitos, y acepta el aviso de privacidad. Te damos $500 de saldo de demostración. 📱',
      actions: [{ t: 'Registrarme', fn: () => openRegister() }] },
    { id: 'cupon', k: ['cupon', 'bienvenida', 'codigo de bienvenida', 'descuento', 'promocion', 'promo', 'regalo'],
      r: () => `Tu cupón es ${CUPON} 🎁 Da ${mxn(CUPON_VALOR)} de descuento en tu primera compra de despensa (mínimo ${mxn(CUPON_VALOR)}). ${S.user && S.compras > 0 ? 'Ya hiciste tu primera compra, así que ese cupón ya no aplica.' : ''}`,
      actions: [{ t: 'Ir a Despensa', go: 'despensa' }] },
    { id: 'mp', k: ['mercado pago', 'mercadopago', 'bonificacion', 'vincular'],
      r: () => `Con Mercado Pago recibes ${mxn(MP_BONO)} de bonificación en compras desde ${mxn(MP_MIN)}. ${S.mpVinculado ? 'Tu cuenta ya está vinculada ✅' : 'Para usarlo primero vincula tu cuenta (simulado) en la sección Mercado Pago.'}`,
      actions: [{ t: 'Ver Mercado Pago', scroll: '#mercadopago' }] },
    { id: 'seguridad', k: ['seguro', 'segura', 'seguridad', 'privacidad', 'datos', 'fraude', 'confianza', 'estafa', 'aviso'],
      r: 'Tu seguridad es lo primero 🔒 Pedimos solo nombre y celular, nunca tu NIP ni claves. En esta demo tus datos se guardan solo en tu navegador y puedes borrarlos con “Reiniciar demostración”. Si prefieres, paga en efectivo con código en tienda.' },
    { id: 'saldo', k: ['saldo', 'cuanto tengo', 'monedero', 'mi dinero'],
      r: () => S.user ? `Tu saldo es ${mxn2(S.saldo)} y tienes ${fmt(S.puntos)} puntos.` : needUser.r,
      actions: [{ t: 'Ver monedero', go: 'monedero' }] },
    { id: 'puntos', k: ['puntos', 'canjear', 'canje', 'recompensa'],
      r: () => S.user ? `Ganas 1 punto por cada $${PESOS_POR_PUNTO} pagados. ${PTS_CANJE} puntos = ${mxn(PTS_VALOR)} en tu monedero. Tienes ${fmt(S.puntos)} puntos${S.puntos >= PTS_CANJE ? ' y ya puedes canjear 🎉' : `; te faltan ${PTS_CANJE - S.puntos} para canjear`}.` : `Ganas 1 punto por cada $${PESOS_POR_PUNTO} pagados y ${PTS_CANJE} puntos = ${mxn(PTS_VALOR)}.`,
      actions: [{ t: 'Ir a Monedero', go: 'monedero' }] },
    { id: 'referidos', k: ['referido', 'referidos', 'invitar', 'recomendar', 'invita', 'vecina', 'mi codigo'],
      r: () => S.user ? `Tu código de referido es ${S.user.ref}. Cada vecina que haga su primera transacción te da ${PTS_REF} puntos a ti y a ella. Llevas ${S.referidos}.` : 'Regístrate para obtener tu código de referido y ganar puntos al invitar vecinas.',
      actions: [{ t: 'Ver referidos', scroll: '#referidos' }] },
    { id: 'ahorro', k: ['ahorro', 'ahorrar', 'meta', 'quincena', 'rinde', 'cuanto ahorre'],
      r: () => S.user ? `Esta quincena llevas ${mxn2(S.q.ahorro)} ahorrados de tu meta de ${mxn(S.meta)} (${S.meta ? Math.min(100, Math.round(S.q.ahorro / S.meta * 100)) : 0}%). Compra con Mercado Pago desde ${mxn(MP_MIN)} y aprovecha el cupón para avanzar más.` : 'Compara tus compras contra la marca líder y fija una meta quincenal. Primero regístrate y empieza a ahorrar. 💡',
      actions: [{ t: 'Ver mi ahorro', scroll: '#ahorro' }] },
    { id: 'despensa', k: ['despensa', 'productos', 'precios', 'comprar', 'canasta', 'carrito', 'catalogo', 'ofertas', 'super'],
      r: 'En Despensa buscas productos, filtras por categoría, armas tu canasta y ves cuánto ahorras frente a la marca líder. 🛒', actions: [{ t: 'Ir a Despensa', go: 'despensa' }] },
    { id: 'servicios', k: ['servicio', 'servicios', 'luz', 'agua', 'gas', 'recibo', 'internet', 'recarga', 'recargar', 'telefono'],
      r: 'En Pagos y recargas pagas luz, agua, gas, internet o teléfono, y recargas tu celular. Validamos la referencia y el monto, y puedes pagar con monedero o con código en efectivo. 🧾', actions: [{ t: 'Ir a Pagos', go: 'pagos' }] },
    { id: 'envios', k: ['envio', 'envios', 'enviar dinero', 'mandar dinero', 'transferir'],
      r: 'En Envíos mandas dinero (de $10 a $3,000) al celular que elijas. No puedes enviarte a tu mismo número. 💸', actions: [{ t: 'Ir a Envíos', go: 'envios' }] },
    { id: 'efectivo', k: ['efectivo', 'codigo de pago', 'pagar en tienda', 'caja', 'pendiente'],
      r: () => S.user ? `Si eliges “Efectivo en tienda” se genera un código 3B-XXXXXX para pagar en caja. Tienes ${S.pend.length} código${S.pend.length === 1 ? '' : 's'} pendiente${S.pend.length === 1 ? '' : 's'}.` : 'Con “Efectivo en tienda” se genera un código para pagar en caja de tu tienda 3B.',
      actions: [{ t: 'Ver pendientes', go: 'monedero' }] },
    { id: 'pago', k: ['pagar', 'formas de pago', 'metodo de pago', 'como pago'],
      r: 'Puedes pagar con Monedero 3B, Mercado Pago o efectivo en tienda (con código). Tú eliges la que te dé más confianza.' },
    { id: 'multi', k: ['modulos', 'multimodulo', 'que puedo hacer', 'que ofrece', 'que es', 'super app', 'para que sirve'],
      r: () => `La 3B Súper App junta tres módulos: 🛒 Despensa, 🧾 Pagos y recargas y 💸 Envíos. ${S.user ? `Has usado ${Object.values(S.modulos).filter(Boolean).length} de 3.` : ''}` },
    { id: 'tiendas', k: ['tienda', 'sucursal', 'cerca', 'qr', 'cartel', 'colonia'],
      r: 'En tu tienda 3B hay carteles con QR: escanéalo para descargar la app y llevarte $30 en tu primera compra. 🏪' },
    { id: 'whatsapp', k: ['whatsapp', 'humano', 'persona', 'asesor', 'agente', 'ayuda', 'contacto', 'queja', 'soporte'],
      r: 'Si prefieres hablar con una persona, escríbenos por WhatsApp Business. (En este prototipo el contacto es solo ilustrativo.) 💬' },
    { id: 'error', k: ['error', 'falla', 'no funciona', 'problema', 'no me cobro', 'cobro doble'],
      r: 'Lamento el problema. Si un pago falla no se te cobra nada. Intenta de nuevo o revisa tu saldo en Monedero.', actions: [{ t: 'Ver movimientos', go: 'monedero' }] },
    { id: 'resultados', k: ['resultados', 'campana', 'metricas', 'dashboard', 'descargas totales', 'activacion', 'retencion', 'embudo', 'kpi'],
      r: () => `Primeros 90 días (datos ficticios del Entregable 3):\n• Descargas: ${fmt(T.descargas)} (meta 300,000)\n• Activación: ${pct(T.activacion)} (meta 40%)\n• Costo 1.ª transacción: ${mxn2(T.costo)} (meta ≤ $40)\n• Retención: ${pct(T.retencion)} · Multimódulo: ${pct(T.multimodulo)}`,
      actions: [{ t: 'Ver resultados', scroll: '#resultados' }] },
    { id: 'mejorcanal', k: ['mejor canal', 'que canal', 'canal mas eficiente', 'cual canal'],
      r: 'El correo es el más eficiente ($11.66 por primera transacción) y Mercado Pago logra la mejor activación entre canales con volumen (62.7%). Instagram aporta más descargas.' },
    { id: 'gracias', k: ['gracias', 'perfecto', 'excelente'], r: '¡Con gusto! 😊 Aquí sigo por si necesitas algo más.' },
    { id: 'adios', k: ['adios', 'hasta luego', 'bye', 'nos vemos'], r: '¡Hasta pronto! Que tu quincena rinda. 👋' }
  ];
  const QUICK = ['¿Cómo me registro?', 'Cupón de bienvenida', '¿Cuál es mi saldo?', 'Mercado Pago', 'Pagar servicios', 'Mis referidos', 'Resultados'];
  const FALLBACK = 'No estoy seguro de haber entendido 🤔 Puedo ayudarte con registro, cupón, saldo y puntos, despensa, pagos, envíos, Mercado Pago, referidos o resultados.';

  function addMsg(text, who = 'bot') { const d = document.createElement('div'); d.className = 'msg msg--' + who; d.textContent = text; log.append(d); log.scrollTop = log.scrollHeight; return d; }
  function setChips(list) {
    const box = $('#chatChips'); box.innerHTML = '';
    list.forEach(a => {
      const b = document.createElement('button'); b.type = 'button';
      const obj = typeof a === 'object';
      b.className = 'qchip' + (obj ? ' qchip--go' : ''); b.textContent = obj ? a.t : a;
      b.addEventListener('click', () => {
        if (!obj) return ask(a);
        if (window.innerWidth < 700) closeChat();
        if (a.fn) a.fn(); else if (a.go) goTab(a.go); else if (a.scroll) $(a.scroll).scrollIntoView({ behavior: 'smooth' });
      });
      box.append(b);
    });
  }
  function match(q) {
    const n = ' ' + norm(q) + ' '; let best = null, score = 0;
    for (const it of INTENTS) {
      let s = 0;
      for (const k of it.k) { const kn = norm(k); if (kn && (kn.length <= 3 ? n.includes(' ' + kn + ' ') : n.includes(kn))) s += kn.length; }
      if (s > score) { score = s; best = it; }
    }
    return best;
  }
  function reply(q) {
    const it = match(q);
    const typing = document.createElement('div'); typing.className = 'msg msg--bot typing'; typing.innerHTML = '<i></i><i></i><i></i>';
    log.append(typing); log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      typing.remove();
      if (!it) { addMsg(FALLBACK); setChips(QUICK); return; }
      addMsg(typeof it.r === 'function' ? it.r() : it.r);
      setChips([...(it.actions || []), ...QUICK.slice(0, 3)]);
    }, 450 + Math.random() * 350);
  }
  function ask(q) { q = q.trim(); if (!q) return; addMsg(q, 'user'); reply(q); }

  let greeted = false;
  function openChat(question) {
    chat.hidden = false; fab.setAttribute('aria-expanded', true); $('#chatBadge').style.display = 'none';
    if (!greeted) { greeted = true; addMsg(S.user ? `¡Hola, ${firstName(S.user.nombre)}! Soy 3B Asistente 👋 ¿En qué te ayudo?` : '¡Hola, soy 3B Asistente! 👋 Tu despensa inteligente, ahora en tu celular. ¿En qué te ayudo?'); setChips(QUICK); }
    if (typeof question === 'string') ask(question);
    setTimeout(() => input.focus(), 50);
  }
  function closeChat() { chat.hidden = true; fab.setAttribute('aria-expanded', false); }
  fab.addEventListener('click', () => chat.hidden ? openChat() : closeChat());
  $('#chatClose').addEventListener('click', () => { closeChat(); fab.focus(); });
  $('#btnHablar').addEventListener('click', () => openChat());
  $('#chatForm').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !chat.hidden) { closeChat(); fab.focus(); } });

  /* ---------- Inicio ---------- */
  calc(); renderAll();
  const refParam = new URLSearchParams(location.search).get('ref');
  if (refParam && /^[A-Za-z]{4}\d{3}$/.test(refParam) && !S.user) { $('#regRef').value = refParam.toUpperCase(); toast('Te invitaron a la 3B Súper App 🎁 Regístrate para ganar puntos.'); }
})();