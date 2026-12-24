(function(){try{var q=new URLSearchParams(location.search),s=q.get('utm_source'),c=q.get('utm_campaign'),a=q.get('utm_content'),fb=q.get('fbclid');if(s||c||fb)localStorage.setItem('bz-origen',JSON.stringify({v:[s||'meta',c,a].filter(Boolean).join(' · '),t:Date.now()}))}catch(e){}})();
function bzOrigen(){try{var o=JSON.parse(localStorage.getItem('bz-origen')||'null');return o&&Date.now()-o.t<30*864e5?o.v:''}catch(e){return ''}}
/* Píxel de Meta «BZ Print web» */
if(!window.fbq){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init","1623758562832796");fbq("track","PageView");}
/* Pantalla de compra de la tienda online BZ (catálogo de librería y apuntes UTN).
   Uso:  BZTienda.init('libreria')   → si quedó un pedido sin pagar, muestra el botón para pagarlo
         BZTienda.checkout({kind:'libreria'|'utn', items:[...], onSent:function(r){...}})
   Los precios los calcula el servidor (shopQuote / shopSubmit en Tienda.gs); acá solo se muestran. */
/* Cuenta única y BZ Coins (cuenta.js): si no carga, la compra sigue igual */
(function () { var b = document.currentScript && document.currentScript.src, s = document.createElement('script'); s.async = true; s.src = b ? new URL('cuenta.js', b).href : 'https://bzprintsf-commits.github.io/pedidos/cuenta.js'; document.head.appendChild(s); })();
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbzfCmaFBx8oW39Ky4eg3Fz92gktO4IFFY5h47lJ849GJoH9nqg4OLRGqhppUuGgdwykeQ/exec';
  var NOMBRES = { libreria: 'Librería BZ', utn: 'Apuntes UTN' };
  function run(fn) {
    var a = [].slice.call(arguments, 1);
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: a }) })
      .then(function (r) { if (!r.ok) throw new Error('Sin conexión (' + r.status + '). Probá de nuevo.'); return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error); return j.data; });
  }
  var money = function (n) { return '$' + Math.round(n).toLocaleString('es-AR'); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var INIT = null;
  function init() { if (!INIT) INIT = run('getInit'); return INIT; }

  var css = '.bzt-wrap{position:fixed;inset:0;z-index:9999;background:rgba(10,12,20,.65);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:16px;font-family:"Source Sans 3","Segoe UI",system-ui,sans-serif;color:#151823}' +
    '.bzt{background:#fff;border-radius:20px;width:min(640px,100%);margin:auto;box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden}' +
    '.bzt-h{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#0A0F2E;color:#fff;padding:16px 18px;border-bottom:4px solid #3D5BFF}' +
    '.bzt-h b{font:400 1.5rem/1 Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.01em}.bzt-h small{display:block;color:#B5BBD6;font-weight:600}' +
    '.bzt-x{border:0;background:#fff;color:#14215E;width:36px;height:36px;border-radius:50%;font-size:1.3rem;cursor:pointer;flex:none}' +
    '.bzt-b{padding:16px 18px 20px;display:grid;gap:14px}.bzt-b h3{margin:0;font:700 1rem "Source Sans 3",sans-serif;color:#14215E;text-transform:uppercase;letter-spacing:.06em}' +
    '.bzt-l{display:grid;gap:6px;max-height:260px;overflow-y:auto;border:1px solid #DCDFEA;border-radius:12px;padding:8px 10px}' +
    '.bzt-li{display:flex;justify-content:space-between;gap:10px;font-size:.92rem;border-bottom:1px solid #EEF0F6;padding-bottom:6px}.bzt-li:last-child{border:0;padding:0}' +
    '.bzt-li span{min-width:0;overflow-wrap:anywhere}.bzt-li small{display:block;color:#5B6075}.bzt-li b{white-space:nowrap}.bzt-li .ask{color:#B5530A}' +
    '.bzt label{display:block;font-weight:600;font-size:.92rem}.bzt input[type=text],.bzt input[type=tel],.bzt select,.bzt textarea{width:100%;box-sizing:border-box;font:16px "Source Sans 3",sans-serif;padding:10px 12px;border:1px solid #DCDFEA;border-radius:10px;margin-top:4px;background:#fff;color:#151823}' +
    '.bzt textarea{min-height:60px;resize:vertical}.bzt-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.bzt-seg{display:grid;gap:8px}.bzt-seg label{display:flex;gap:10px;align-items:flex-start;border:1px solid #DCDFEA;border-radius:12px;padding:10px 12px;cursor:pointer}' +
    '.bzt-seg label:has(input:checked){border-color:#3F51C9;background:#E3E7FB}.bzt-seg small{display:block;font-weight:400;color:#5B6075}' +
    '.bzt-t{display:grid;gap:3px}.bzt-r{display:flex;justify-content:space-between;color:#5B6075}.bzt-r b{color:#151823}' +
    '.bzt-big{display:flex;justify-content:space-between;align-items:baseline;border-top:2px solid #14215E;padding-top:8px;margin-top:4px}.bzt-big span{font:400 1.3rem Anton,Impact,sans-serif;text-transform:uppercase;color:#14215E}.bzt-big b{font:400 2rem Anton,Impact,sans-serif;color:#14215E}' +
    '.bzt-btn{display:flex;width:100%;box-sizing:border-box;align-items:center;justify-content:center;font:700 1.02rem "Source Sans 3",sans-serif;border:0;border-radius:999px;padding:14px 18px;cursor:pointer;text-decoration:none}' +
    '.bzt-main{background:#14215E;color:#fff}.bzt-main:disabled{opacity:.5;cursor:wait}.bzt-mp{background:#009EE3;color:#fff}.bzt-y{background:#F7B500;color:#151823}.bzt-wa{background:#1FA855;color:#fff}.bzt-line{background:#fff;color:#14215E;border:2px solid #14215E}' +
    '.bzt-note{background:#FFF3D1;color:#5A3D00;border-radius:10px;padding:10px 12px;font-size:.92rem}.bzt-ok{background:#E3F7EA;border:1px solid #9BDDB2;color:#0F5E2E;border-radius:12px;padding:12px 14px;font-weight:600}' +
    '.bzt-err{color:#D23B3B;font-weight:700}.bzt-msg{font-weight:600}.bzt-bank{background:#E3E7FB;border-radius:12px;padding:10px 12px;display:grid;gap:6px}.bzt-bank div{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.bzt-bank b{word-break:break-all}' +
    '.bzt-copy{font:600 .8rem "Source Sans 3",sans-serif;border:1px solid #3F51C9;background:#fff;color:#3F51C9;border-radius:999px;padding:3px 10px;cursor:pointer}' +
    '.bzt-pill{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9998;background:#F7B500;color:#151823;border:0;border-radius:999px;padding:12px 18px;font:700 .95rem "Source Sans 3",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3);cursor:pointer}' +
    '@media(max-width:560px){.bzt-two{grid-template-columns:1fr}.bzt-wrap{padding:0}.bzt{border-radius:0;min-height:100%}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var wrap = null;
  function modal(title, sub) {
    close();
    wrap = document.createElement('div'); wrap.className = 'bzt-wrap';
    wrap.innerHTML = '<div class="bzt" role="dialog" aria-modal="true" aria-label="Finalizar compra"><div class="bzt-h"><div><b></b><small></small></div><button class="bzt-x" type="button" aria-label="Cerrar">×</button></div><div class="bzt-b"></div></div>';
    wrap.querySelector('.bzt-h b').textContent = title; wrap.querySelector('.bzt-h small').textContent = sub || '';
    wrap.querySelector('.bzt-x').onclick = close;
    document.body.appendChild(wrap); document.body.style.overflow = 'hidden';
    return wrap.querySelector('.bzt-b');
  }
  function close() { if (wrap) { wrap.remove(); wrap = null; document.body.style.overflow = ''; } }

  function checkout(o) {
    var b = modal('Finalizar compra', NOMBRES[o.kind]);
    b.innerHTML = '<div style="text-align:center;padding:36px 8px"><div style="width:38px;height:38px;margin:0 auto 14px;border:4px solid #dde3f5;border-top-color:#2747d9;border-radius:50%;animation:bzt-spin .8s linear infinite"></div><b>Preparando tu compra…</b><p style="margin:6px 0 0;opacity:.7">Estamos confirmando precios y stock. Tarda unos segundos.</p><style>@keyframes bzt-spin{to{transform:rotate(360deg)}}</style></div>';
    Promise.all([init(), run('shopQuote', o.kind, o.items)]).then(function (res) { form(o, res[0], res[1]); })
      .catch(function (e) { b.innerHTML = '<p class="bzt-err"></p><button class="bzt-btn bzt-line" type="button">Cerrar</button>'; b.querySelector('.bzt-err').textContent = e.message; b.querySelector('button').onclick = close; });
  }

  function form(o, I, q) {
    var b = wrap.querySelector('.bzt-b'), saved = store.get('bzt-datos', {});
    b.innerHTML =
      '<h3>Tu pedido</h3><div class="bzt-l">' + q.lines.map(function (l) {
        return '<div class="bzt-li"><span>' + l.q + ' × ' + esc(l.nombre) + '<small>' + esc(l.detalle) + '</small></span><b' + (l.confirmar ? ' class="ask">A confirmar' : '>' + money(l.subtotal)) + '</b></div>';
      }).join('') + '</div>' +
      (q.confirmar ? '<div class="bzt-note">Hay productos <b>por encargo o a confirmar</b>. Mandá el pedido y te escribimos por WhatsApp para confirmar precio y disponibilidad <b>antes de cobrarte</b>.</div>' : '') +
      '<h3>Tus datos</h3><div class="bzt-two"><label>Nombre y apellido<input type="text" id="bzt-n" autocomplete="name" maxlength="80"></label><label>Teléfono (WhatsApp)<input type="tel" id="bzt-t" autocomplete="tel" inputmode="tel" maxlength="20" placeholder="342 612 3456"></label></div>' +
      '<h3>Entrega</h3><div class="bzt-seg"><label><input type="radio" name="bzt-e" value="punto"><span>Retiro en un punto BZ<small>Sin costo</small></span></label>' +
      '<label><input type="radio" name="bzt-e" value="domicilio"><span>Envío a domicilio<small>Lun a vie desde las 15 hs · ' + money(q.envio) + ' · gratis desde ' + money(q.envioGratis) + '</small></span></label></div>' +
      '<label id="bzt-wp" hidden>Punto de retiro<select id="bzt-p"><option value="">Elegí un punto…</option></select></label>' +
      '<div id="bzt-wd" hidden><label>Dirección (calle, número, piso/depto)<input type="text" id="bzt-d" autocomplete="street-address" maxlength="200"></label><label style="margin-top:8px">Barrio y referencias<input type="text" id="bzt-r" maxlength="200"></label></div>' +
      '<label>Aclaraciones (opcional)<textarea id="bzt-c" maxlength="1000" placeholder="Ej: colores, horario para recibirlo…"></textarea></label>' +
      '<div class="bzt-t" id="bzt-tot"></div><p class="bzt-err" id="bzt-err" hidden></p>' +
      '<button class="bzt-btn bzt-main" type="button" id="bzt-go">' + (q.confirmar ? 'Enviar pedido' : 'Continuar al pago') + '</button>';
    var $ = function (id) { return b.querySelector('#' + id); };
    I.puntos.forEach(function (p) { var op = document.createElement('option'); op.value = op.textContent = p; $('bzt-p').appendChild(op); });
    $('bzt-n').value = saved.n || ''; $('bzt-t').value = saved.t || '';
    var ent = function () { var r = b.querySelector('input[name=bzt-e]:checked'); return r ? r.value : ''; };
    function tot() {
      var envio = ent() === 'domicilio' && q.subtotal < q.envioGratis ? q.envio : 0;
      $('bzt-wp').hidden = ent() !== 'punto'; $('bzt-wd').hidden = ent() !== 'domicilio';
      $('bzt-tot').innerHTML = '<div class="bzt-r"><span>Productos</span><b>' + money(q.productos) + '</b></div>' +
        (q.anillado ? '<div class="bzt-r"><span>Anillados</span><b>' + money(q.anillado) + '</b></div>' : '') +
        (ent() === 'domicilio' ? '<div class="bzt-r"><span>Envío</span><b>' + (envio ? money(envio) : 'Gratis') + '</b></div>' : '') +
        '<div class="bzt-big"><span>' + (q.confirmar ? 'Total estimado' : 'Total') + '</span><b>' + money(q.subtotal + envio) + '</b></div><div id="bzt-coins"></div>';
      if (window.BZCuenta) BZCuenta.aviso($('bzt-coins'), q.subtotal);
    }
    b.querySelectorAll('input[name=bzt-e]').forEach(function (r) { r.onchange = tot; });
    tot();
    $('bzt-go').onclick = function () {
      var err = function (t) { $('bzt-err').textContent = t; $('bzt-err').hidden = !t; };
      var n = $('bzt-n').value.trim(), t = $('bzt-t').value.replace(/\D/g, '');
      if (!n) return err('Escribí tu nombre.');
      if (t.length < 8) return err('Escribí tu teléfono con característica (ej: 342 612 3456).');
      if (!ent()) return err('Elegí cómo recibís el pedido.');
      if (ent() === 'punto' && !$('bzt-p').value) return err('Elegí el punto de retiro.');
      if (ent() === 'domicilio' && !$('bzt-d').value.trim()) return err('Escribí la dirección de envío.');
      err(''); store.set('bzt-datos', { n: n, t: $('bzt-t').value });
      var btn = $('bzt-go'); btn.disabled = true; btn.textContent = 'Enviando pedido…';
      run('shopSubmit', o.kind, { cuenta: window.BZCuenta ? BZCuenta.token() : '', anuncio: bzOrigen(), items: o.items, nombre: n, tel: t, notas: $('bzt-c').value,
        entrega: { tipo: ent(), punto: $('bzt-p').value, direccion: $('bzt-d').value, ref: $('bzt-r').value } })
        .then(function (r) {
          r.kind = o.kind; r.t = Date.now(); store.set('bzt-ultimo-' + o.kind, r);
          if (o.onSent) try { o.onSent(r); } catch (e) {}
          try { fbq('track','Purchase',{value:Number(r.total)||0,currency:'ARS',content_category:o.kind}); } catch (e) {}
          pay(r, I);
        }).catch(function (e) { btn.disabled = false; btn.textContent = 'Continuar al pago'; err(e.message); });
    };
  }

  function pay(r, I) {
    var b = modal('Pedido ' + r.id, NOMBRES[r.kind]), cfg = I.cfg;
    var wa = 'https://wa.me/' + cfg.wa + '?text=' + encodeURIComponent('Hola BZ! Hice el pedido ' + r.id + ' en la tienda online (' + money(r.total) + ').');
    if (!r.pagar) {
      b.innerHTML = '<div class="bzt-ok">¡Recibimos tu pedido ' + esc(r.id) + '! Tiene productos a confirmar: te escribimos por WhatsApp con el precio final y cómo pagarlo.</div>' +
        '<a class="bzt-btn bzt-wa" target="_blank" rel="noopener" href="' + wa + '">Avisar por WhatsApp</a><button class="bzt-btn bzt-line" type="button" id="bzt-fin">Listo</button>';
      b.querySelector('#bzt-fin').onclick = close; store.set('bzt-ultimo-' + r.kind, null); pill(r.kind);
      return;
    }
    var bank = [['Alias', cfg.alias], ['CVU / CBU', cfg.cvu], ['Titular', cfg.titular], ['Monto', money(r.total)]].filter(function (x) { return x[1]; });
    b.innerHTML = '<div class="bzt-ok">Último paso: pagá ' + money(r.total) + ' y tu pedido queda confirmado. Si no lo pagás, no se prepara.</div>' +
      (cfg.mp ? '<h3>Opción 1 · Mercado Pago (se confirma solo)</h3><button class="bzt-btn bzt-mp" type="button" id="bzt-mp">Pagar con Mercado Pago</button><button class="bzt-btn bzt-line" type="button" id="bzt-chk" hidden>Ya pagué, verificar</button><p class="bzt-msg" id="bzt-mpm" hidden></p>' : '') +
      '<div id="bzt-tr"><h3>' + (cfg.mp ? 'Opción 2 · ' : '') + 'Transferencia</h3><div class="bzt-bank" id="bzt-bank"></div>' +
      '<label style="margin-top:10px">Número de operación (está en el comprobante)<input type="text" id="bzt-op" inputmode="numeric" maxlength="30"></label>' +
      '<label style="margin-top:8px">Comprobante (foto o PDF)<input type="file" id="bzt-f" accept="image/*,application/pdf"></label>' +
      '<button class="bzt-btn bzt-y" type="button" id="bzt-cb" style="margin-top:10px">Enviar comprobante</button><p class="bzt-msg" id="bzt-cm" hidden></p></div>' +
      '<a class="bzt-btn bzt-wa" target="_blank" rel="noopener" href="' + wa + '">Avisar por WhatsApp</a>';
    var $ = function (id) { return b.querySelector('#' + id); };
    var say = function (id, t, ok) { var m = $(id); m.textContent = t; m.hidden = !t; m.style.color = ok === true ? '#1FA855' : ok === false ? '#D23B3B' : ''; };
    if (bank.length > 1) bank.forEach(function (x) {
      var row = document.createElement('div'); row.innerHTML = '<span></span><b></b>' + (x[0] !== 'Titular' ? '<button class="bzt-copy" type="button">Copiar</button>' : '');
      row.querySelector('span').textContent = x[0]; row.querySelector('b').textContent = x[1];
      var c = row.querySelector('.bzt-copy'); if (c) c.onclick = function () { var v = x[0] === 'Monto' ? String(r.total) : x[1]; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { c.textContent = 'Copiado'; }).catch(function () { prompt('Copiá:', v); }); };
      $('bzt-bank').appendChild(row);
    }); else $('bzt-bank').textContent = 'Pedinos los datos de transferencia por WhatsApp.';
    var pagado = function () { store.set('bzt-ultimo-' + r.kind, null); pill(r.kind); $('bzt-tr').hidden = true; if ($('bzt-mp')) { $('bzt-mp').hidden = true; $('bzt-chk').hidden = true; } };
    if ($('bzt-mp')) {
      $('bzt-mp').onclick = function () {
        var w = window.open('', '_blank'); say('bzt-mpm', 'Abriendo Mercado Pago…');
        run('payMP', r.id, r.token).then(function (url) {
          if (!/^https:\/\//.test(url)) throw new Error('Link inválido');
          if (w) w.location = url; else window.open(url, '_blank');
          $('bzt-chk').hidden = false; say('bzt-mpm', 'Cuando termines de pagar, volvé acá y tocá "Ya pagué, verificar".');
        }).catch(function (e) { if (w) w.close(); say('bzt-mpm', e.message, false); });
      };
      $('bzt-chk').onclick = function () {
        say('bzt-mpm', 'Consultando Mercado Pago…');
        run('checkMP', r.id, r.token).then(function (x) { say('bzt-mpm', x.msg, x.ok); if (x.ok) pagado(); }).catch(function (e) { say('bzt-mpm', e.message, false); });
      };
    }
    $('bzt-cb').onclick = function () {
      var f = $('bzt-f').files[0], op = $('bzt-op').value.replace(/\D/g, '');
      if (!f) return say('bzt-cm', 'Adjuntá la foto o PDF del comprobante.', false);
      if (f.size > 10 * 1048576) return say('bzt-cm', 'El comprobante pesa más de 10 MB.', false);
      if (!op) return say('bzt-cm', 'Escribí el número de operación del comprobante.', false);
      $('bzt-cb').disabled = true; say('bzt-cm', 'Enviando y verificando…');
      new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).split(',')[1] || ''); }; fr.onerror = rej; fr.readAsDataURL(f); })
        .then(function (b64) { return run('sendComprobante', r.id, r.token, { b64: b64, name: f.name, mime: f.type, op: op }); })
        .then(function (x) { say('bzt-cm', x.msg, x.ok ? true : undefined); if (x.ok || /^A VERIFICAR/.test(x.estado)) pagado(); else $('bzt-cb').disabled = false; })
        .catch(function (e) { $('bzt-cb').disabled = false; say('bzt-cm', e.message, false); });
    };
  }

  // botón para volver a un pedido que quedó sin pagar (3 días)
  function pill(kind) {
    var old = document.querySelector('.bzt-pill'); if (old) old.remove();
    var r = store.get('bzt-ultimo-' + kind, null);
    if (!r || !r.pagar || Date.now() - r.t > 3 * 864e5) return;
    var p = document.createElement('button'); p.className = 'bzt-pill'; p.type = 'button'; p.textContent = 'Pagar pedido ' + r.id;
    p.onclick = function () { init().then(function (I) { pay(r, I); }); };
    document.body.appendChild(p);
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wrap) close(); });
  window.BZTienda = { checkout: checkout, init: function (kind) { pill(kind); setTimeout(function () { init().catch(function () { INIT = null; }); }, 1500); } };
})();
