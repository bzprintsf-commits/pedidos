/* Cuenta única BZ + BZ Coins. La usan las tres webs: el cotizador la carga directo; UTN y librería, desde tienda.js.
   La sesión vive en este navegador (mismo dominio = se entra una vez para las tres). El saldo lo calcula el servidor (Cuentas.gs).
   Comprar sin cuenta sigue igual. Con CLIENT_ID vacío no se muestra nada. */
(function () {
  if (window.BZCuenta) return;
  var CLIENT_ID = '298285350494-7ilifvp0l8mhfm8bfniu4jcbfcjpibnq.apps.googleusercontent.com'; // ID de cliente de Google (público): el mismo que GOOGLE_CLIENT_ID en Cuentas.gs
  var API = 'https://script.google.com/macros/s/AKfycbzfCmaFBx8oW39Ky4eg3Fz92gktO4IFFY5h47lJ849GJoH9nqg4OLRGqhppUuGgdwykeQ/exec';
  var KEY = 'bz-cuenta', CADA = 10000, WA = 'https://wa.me/5493426128483?text=' + encodeURIComponent('Hola BZ! Quiero borrar mi cuenta BZ.');
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { API = window.BZ_API_PRUEBA || API; CLIENT_ID = window.BZ_CLIENT_PRUEBA || CLIENT_ID; }
  var activo = !!CLIENT_ID && /^(bzprintsf-commits\.github\.io|localhost|127\.0\.0\.1)$/.test(location.hostname);

  function leer() { try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); return c && c.sesion ? c : null; } catch (e) { return null; } }
  function guardar(c) { try { if (c) localStorage.setItem(KEY, JSON.stringify(c)); else localStorage.removeItem(KEY); } catch (e) {} }
  // página desde la que entra, para el registro de ingresos (Cuentas.gs, CU_WEBS)
  var WEB = { pedidos: 'cotizador', utn: 'utn', catalogo: 'libreria' }[location.pathname.split('/')[1]] || '';
  function run(fn, a) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: [a, WEB] }) })
      .then(function (r) { if (!r.ok) throw new Error('Sin conexión. Probá de nuevo.'); return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error); return j.data; });
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function num(n) { return Number(n || 0).toLocaleString('es-AR', { maximumFractionDigits: 2 }); }
  function coins(n) { return num(n) + (n > 0 && n <= 1 ? ' BZ Coin' : ' BZ Coins'); }

  var barra = null, panel = null, avisos = [], C = leer();
  function pintar() {
    if (barra) barra.textContent = C ? 'Hola, ' + (String(C.nombre || '').split(' ')[0] || 'BZ') + ' · ' + coins(C.saldo) : 'Entrá y sumá BZ Coins';
    avisos = avisos.filter(function (a) { return document.contains(a.e); });
    avisos.forEach(function (a) { linea(a.e, a.m); });
  }
  function poner(c) { C = c; guardar(c); pintar(); }
  function refrescar() {
    if (!C) return Promise.resolve(null);
    var s = C.sesion;
    return run('cuentaVer', s).then(function (r) { if (!C || C.sesion !== s) return null; r.sesion = s; poner(r); return r; })
      .catch(function (e) { if (/SESION_VENCIDA/.test(e.message)) { poner(null); return null; } throw e; });
  }

  /* ---------- panel ---------- */
  function cerrar() { if (panel) { panel.remove(); panel = null; if (barra) barra.focus(); } }
  function abrir() {
    cerrar();
    panel = el('div', 'bzc-w'); var d = el('div', 'bzc'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Tu cuenta BZ');
    var h = el('div', 'bzc-h'); h.appendChild(el('b', '', 'Tu cuenta BZ')); var x = el('button', 'bzc-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Cerrar'); x.onclick = cerrar; h.appendChild(x);
    var b = el('div', 'bzc-b'); d.appendChild(h); d.appendChild(b); panel.appendChild(d);
    panel.onclick = function (e) { if (e.target === panel) cerrar(); };
    document.body.appendChild(panel); x.focus();
    if (C) { ver(b); refrescar().then(function () { if (panel && document.contains(b)) { if (C) ver(b); else entrar(b, 'Tu sesión venció. Entrá de nuevo.'); } }).catch(function () { if (document.contains(b)) b.appendChild(el('p', 'bzc-err', 'No pudimos actualizar el saldo. Probá en un rato.')); }); }
    else entrar(b);
  }
  function entrar(b, msg) {
    b.textContent = '';
    if (msg) b.appendChild(el('p', 'bzc-err', msg));
    b.appendChild(el('p', '', 'Una sola cuenta para imprimir, apuntes UTN y librería.'));
    b.appendChild(el('p', '', 'Sumás 1 BZ Coin cada $' + num(CADA) + ' de compra pagada, sin contar el envío. Las compras más chicas también suman: con $5.000, media.'));
    // Google no deja iniciar sesión dentro de Instagram, Facebook y similares
    if (/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|; wv\)/i.test(navigator.userAgent)) {
      b.appendChild(el('p', 'bzc-nota', 'Para entrar, abrí esta página en Chrome o Safari: tocá los tres puntos de arriba y elegí «Abrir en el navegador».'));
    } else {
      var g = el('div', 'bzc-g'); b.appendChild(g); var est = el('p', 'bzc-chico', 'Cargando el botón de Google…'); b.appendChild(est);
      google_().then(function (id) {
        if (!document.contains(g)) return;
        est.textContent = '';
        id.initialize({ client_id: CLIENT_ID, callback: function (r) {
          est.className = 'bzc-chico'; est.textContent = 'Entrando…';
          run('cuentaEntrar', r.credential).then(function (c) { poner(c); if (document.contains(b)) ver(b); })
            .catch(function (e) { est.className = 'bzc-err'; est.textContent = e.message; });
        } });
        id.renderButton(g, { theme: 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', locale: 'es-419', width: 280 });
      }).catch(function () { est.className = 'bzc-err'; est.textContent = 'No pudimos cargar el ingreso con Google. Revisá tu conexión.'; });
    }
    b.appendChild(el('p', 'bzc-chico', 'Es opcional: podés comprar sin cuenta. Guardamos tu nombre, tu mail de Google y qué días entrás, solo para tu cuenta BZ.'));
    var pv = el('p', 'bzc-chico'), pa = el('a', '', 'Privacidad de tu cuenta'); pa.href = '/pedidos/privacidad.html'; pa.target = '_blank'; pa.rel = 'noopener'; pv.appendChild(pa); b.appendChild(pv);
  }
  function ver(b) {
    b.textContent = '';
    b.appendChild(el('p', 'bzc-chico', C.nombre || ''));
    b.appendChild(el('div', 'bzc-s', coins(C.saldo)));
    b.appendChild(el('p', 'bzc-chico', 'Sumás 1 cada $' + num(CADA) + ' de compra, sin contar el envío, cuando se confirma el pago. Las compras más chicas suman la parte que corresponde.'));
    b.appendChild(el('p', '', C.mult > 1 ? 'Sos cliente ' + C.nivel + ': en tu próxima compra sumás ' + Math.round((C.mult - 1) * 100) + '% más.' : 'Comprá seguido y sumá más coins en cada compra.'));
    b.appendChild(el('p', 'bzc-chico', 'Sumás 25% más si compraste en 2 días distintos de los últimos 90, y 50% más si fueron 5. Cuentan las compras pagadas de $5.000 o más. No son dinero y por ahora no se pueden canjear.'));
    b.appendChild(el('h3', '', 'Movimientos'));
    if (!(C.movs || []).length) b.appendChild(el('p', '', 'Todavía no hay movimientos. Tus compras pagadas con la sesión iniciada aparecen acá.'));
    else {
      var l = el('div', 'bzc-l');
      C.movs.forEach(function (m) {
        var r = el('div', 'bzc-m'), t = el('span', '', m.m); t.appendChild(el('small', '', [m.p, m.f].filter(Boolean).join(' · ')));
        r.appendChild(t); r.appendChild(el('b', m.c < 0 ? 'neg' : '', (m.c > 0 ? '+' : '') + num(m.c))); l.appendChild(r);
      });
      b.appendChild(l);
    }
    var s = el('button', 'bzc-out', 'Cerrar sesión'); s.type = 'button';
    s.onclick = function () { try { window.google.accounts.id.disableAutoSelect(); } catch (e) {} poner(null); cerrar(); };
    b.appendChild(s);
    var p = el('p', 'bzc-chico'), a = el('a', '', 'Pedir que borren mi cuenta'); a.href = WA; a.target = '_blank'; a.rel = 'noopener'; p.appendChild(a); b.appendChild(p);
  }
  var G = null;
  function google_() {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve(google.accounts.id);
    if (!G) G = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = function () { ok(google.accounts.id); }; s.onerror = function () { G = null; no(new Error('gsi')); }; document.head.appendChild(s);
    });
    return G;
  }

  /* ---------- línea en el resumen de compra (monto sin envío) ---------- */
  function linea(e, monto) {
    e.textContent = ''; var n = Math.floor(monto / CADA * (C && C.mult || 1) * 100 + 1e-6) / 100; if (!activo || n < 0.1) return;
    if (C) e.appendChild(el('span', '', 'Con esta compra sumás ' + coins(n) + ' cuando se confirme el pago.'));
    else { var k = el('button', 'bzc-lk', 'Entrá con tu cuenta y sumá ' + coins(n)); k.type = 'button'; k.onclick = function (ev) { ev.preventDefault(); abrir(); }; e.appendChild(k); }
  }

  window.BZCuenta = {
    token: function () { C = leer(); return activo && C ? C.sesion : ''; },
    aviso: function (e, monto) { if (!e) return; avisos = avisos.filter(function (a) { return a.e !== e; }); avisos.push({ e: e, m: monto }); linea(e, monto); }
  };
  if (!activo) return;

  var st = el('style'); st.textContent =
    '.bzc-bar{display:flex;justify-content:flex-end;background:#0A0F2E;padding:4px 12px;font-family:"Source Sans 3","Segoe UI",system-ui,sans-serif}' +
    '.bzc-bar button{font:700 .92rem/1.2 inherit;font-family:inherit;color:#fff;background:none;border:0;padding:10px 6px;min-height:40px;cursor:pointer;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#F7B500}' +
    '.bzc-w{position:fixed;inset:0;z-index:10050;background:rgba(10,12,20,.65);display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Source Sans 3","Segoe UI",system-ui,sans-serif;color:#151823}' +
    '.bzc{background:#fff;border-radius:16px;width:min(400px,100%);max-height:calc(100dvh - 32px);overflow-y:auto;text-align:left}' +
    '.bzc-h{display:flex;justify-content:space-between;align-items:center;background:#14215E;color:#fff;padding:12px 16px}.bzc-h b{font-size:1.15rem}' +
    '.bzc-x{border:0;background:none;color:#fff;font-size:1.7rem;line-height:1;width:40px;height:40px;cursor:pointer}' +
    '.bzc-b{padding:16px;display:grid;gap:10px}.bzc-b p{margin:0;font-size:1rem;line-height:1.4;color:#151823}.bzc-b h3{margin:6px 0 0;font:700 1rem "Source Sans 3",sans-serif;color:#14215E}' +
    '.bzc-b p.bzc-chico{font-size:.88rem;color:#5B6075}.bzc-b p.bzc-err{color:#B42323;font-weight:600}.bzc-b p.bzc-nota{background:#FFF3D1;color:#5A3D00;padding:10px 12px;border-radius:10px}' +
    '.bzc-s{font-weight:800;font-size:2rem;line-height:1.1;color:#14215E}.bzc-g{min-height:44px;display:flex;justify-content:center}' +
    '.bzc-l{display:grid;max-height:240px;overflow-y:auto}.bzc-m{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #DCDFEA}.bzc-m small{display:block;color:#5B6075}.bzc-m b{color:#0F5E2E;white-space:nowrap}.bzc-m b.neg{color:#B42323}' +
    '.bzc-out{font:700 1rem "Source Sans 3",sans-serif;background:#fff;border:2px solid #14215E;color:#14215E;border-radius:999px;padding:11px;cursor:pointer}' +
    '.bzc-lk{font:700 .95rem "Source Sans 3",sans-serif;background:none;border:0;padding:8px 0;color:#3F51C9;text-decoration:underline;cursor:pointer;text-align:left}' +
    '.bzc-bar button:focus-visible,.bzc-x:focus-visible,.bzc-out:focus-visible,.bzc-lk:focus-visible{outline:3px solid #F7B500;outline-offset:2px}';
  document.head.appendChild(st);
  function listo() {
    var w = el('div', 'bzc-bar'); barra = el('button'); barra.type = 'button'; barra.onclick = abrir; w.appendChild(barra);
    document.body.insertBefore(w, document.body.firstChild); pintar();
    refrescar().catch(function () {});
  }
  if (document.body) listo(); else document.addEventListener('DOMContentLoaded', listo);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel) { e.stopImmediatePropagation(); cerrar(); } }, true);
  window.addEventListener('storage', function (e) { if (e.key === KEY) { C = leer(); pintar(); } });
})();
