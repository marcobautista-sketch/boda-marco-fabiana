/* Invitación de boda — lógica de la página.
   Los datos se editan en js/config.js; aquí no hace falta tocar nada. */
{
  const C = window.BODA || {};
  const N = C.novios || { el: 'Marco', ella: 'Fabiana' };
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const enlace = v => /^(https?:\/\/|assets\/|\.\/)/.test(String(v || '')) ? esc(v) : '';
  const get = ruta => ruta.split('.').reduce((o, k) => (o == null ? o : o[k]), C);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f1 = v => v.toFixed(1);

  const copiar = async (texto, boton) => {
    try { await navigator.clipboard.writeText(texto); boton.textContent = '¡Copiado!'; }
    catch { boton.textContent = 'No se pudo copiar'; }
    setTimeout(() => { boton.textContent = boton.dataset.t; }, 1800);
  };

  /* ---------- Textos que vienen de config.js ---------- */
  document.querySelectorAll('[data-c]').forEach(el => {
    const v = get(el.dataset.c);
    if (v) el.textContent = v;
  });
  document.title = `Boda ${N.el} y ${N.ella}`;
  if (C.notaEjemplo) $('#aviso').hidden = false;

  /* ---------- Link personalizado: ?invitado=Familia%20Pérez&pases=3 ---------- */
  const q = new URLSearchParams(location.search);
  const invitado = (q.get('invitado') || '').trim().slice(0, 80);
  const pases = Math.min(Math.max(parseInt(q.get('pases'), 10) || 0, 0), 20);
  if (invitado) {
    $('#para').hidden = false;
    $('#para-nombre').textContent = invitado;
    $('#sobre-para').textContent = `Para ${invitado}`;
    $('#r-nombre').value = invitado;
    if (pases) $('#para-pases').textContent = ` · ${pases} ${pases === 1 ? 'pase' : 'pases'}`;
  }

  /* ---------- Música (opcional) ---------- */
  let audio = null;
  const btnMusica = $('#musica');
  const ponerMusica = encender => {
    if (!audio) return;
    if (encender) audio.play().then(() => btnMusica.setAttribute('aria-pressed', 'true')).catch(() => {});
    else { audio.pause(); btnMusica.setAttribute('aria-pressed', 'false'); }
  };
  if (C.musica && enlace(C.musica)) {
    audio = new Audio(C.musica);
    audio.loop = true;
    btnMusica.hidden = false;
    btnMusica.addEventListener('click', () => ponerMusica(audio.paused));
  }

  /* ---------- Sobre con sello ---------- */
  const sobre = $('#sobre');
  if (C.sobre !== false && sobre) {
    sobre.hidden = false;
    document.documentElement.classList.add('bloqueado');
    const abrir = () => {
      if (sobre.classList.contains('abierto')) return;
      sobre.classList.add('abierto');
      ponerMusica(true);
      setTimeout(() => {
        sobre.classList.add('fuera');
        document.documentElement.classList.remove('bloqueado');
      }, quieto ? 0 : 1600);
      setTimeout(() => sobre.remove(), quieto ? 50 : 2300);
    };
    $('#abrir').addEventListener('click', abrir);
    $('.env').addEventListener('click', abrir);
  }

  /* ---------- Cuenta regresiva ---------- */
  const meta = new Date(C.fecha);
  const fin = C.fin ? new Date(C.fin) : new Date(meta.getTime() + 8 * 36e5);
  const celdas = ['dias', 'horas', 'min', 'seg'].map(k => $('#c-' + k));
  let reloj = 0;
  const tick = () => {
    const d = meta - Date.now();
    if (isNaN(d)) return;
    if (d <= 0) {
      clearInterval(reloj);
      $('.faltan').hidden = true;
      $('#cuenta').innerHTML = `<p class="hoy">${Date.now() < fin ? '¡Hoy es el gran día!' : '¡Gracias por acompañarnos!'}</p>`;
      return;
    }
    const s = Math.floor(d / 1000);
    [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60]
      .forEach((v, i) => { celdas[i].textContent = i ? String(v).padStart(2, '0') : String(v); });
  };
  tick();
  reloj = setInterval(tick, 1000);

  /* ---------- Agregar al calendario ---------- */
  if (!isNaN(meta)) {
    const utc = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const titulo = `Boda de ${N.el} y ${N.ella}`;
    const lugar = [C.ceremonia?.lugar, C.ceremonia?.direccion].filter(Boolean).join(', ');
    const pagina = location.protocol.startsWith('http') ? location.href.split(/[?#]/)[0] : '';
    const g = new URL('https://calendar.google.com/calendar/render');
    g.search = new URLSearchParams({ action: 'TEMPLATE', text: titulo, dates: `${utc(meta)}/${utc(fin)}`, details: pagina, location: lugar });
    $('#cal-google').href = g.toString();
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitacion de boda//ES', 'BEGIN:VEVENT',
      `UID:boda-${utc(meta)}@invitacion`, `DTSTAMP:${utc(new Date())}`,
      `DTSTART:${utc(meta)}`, `DTEND:${utc(fin)}`,
      `SUMMARY:${titulo}`, `LOCATION:${lugar.replace(/([,;])/g, '\\$1')}`,
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    $('#cal-ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  }

  /* ---------- Familia ---------- */
  const familia = (C.familia || []).filter(f => f && f.nombres && f.nombres.length);
  if (familia.length) {
    const box = $('#familia');
    box.hidden = false;
    box.innerHTML = familia.map(f => `<div><h3>${esc(f.titulo)}</h3>${f.nombres.map(n => `<p>${esc(n)}</p>`).join('')}</div>`).join('');
  }

  /* ---------- Galería ---------- */
  const fotos = (C.fotos || []).filter(f => f && enlace(f.src));
  if (fotos.length) {
    $('#galeria').hidden = false;
    const tira = $('#tira');
    tira.innerHTML = fotos.map(f => `<figure><img src="${enlace(f.src)}" alt="${esc(f.alt)}" loading="lazy"></figure>`).join('');
    const mover = dir => tira.scrollBy({ left: dir * tira.clientWidth * 0.8, behavior: quieto ? 'auto' : 'smooth' });
    $('#g-ant').addEventListener('click', () => mover(-1));
    $('#g-sig').addEventListener('click', () => mover(1));
    tira.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') mover(-1);
      if (e.key === 'ArrowRight') mover(1);
    });
  }

  /* ---------- Ceremonia y recepción ---------- */
  const tarjeta = (l, icono) => !l || !l.lugar ? '' : `
    <article class="tarjeta">
      <svg class="ico" aria-hidden="true"><use href="#i-${icono}"/></svg>
      <h3>${esc(l.titulo)}</h3>
      <p class="hora">${esc(l.hora)}</p>
      <p class="sitio">${esc(l.lugar)}</p>
      <p class="dir">${esc(l.direccion)}</p>
      ${enlace(l.mapa) ? `<a class="btn btn-borde" href="${enlace(l.mapa)}" target="_blank" rel="noopener">Ver ubicación</a>` : ''}
    </article>`;
  $('#lugares').innerHTML = tarjeta(C.ceremonia, 'anillos') + tarjeta(C.recepcion, 'cubiertos');

  /* ---------- Itinerario ---------- */
  const iconos = ['sol', 'anillos', 'copas', 'cubiertos', 'musica', 'corazon'];
  const itinerario = C.itinerario || [];
  if (!itinerario.length) $('#dia').hidden = true;
  $('#lista-dia').innerHTML = itinerario.map(p => `
    <li>
      <span class="it-hora">${esc(p.hora)}</span>
      <svg class="ico" aria-hidden="true"><use href="#i-${iconos.includes(p.icono) ? p.icono : 'corazon'}"/></svg>
      <div class="it-txt"><h3>${esc(p.titulo)}</h3>${p.detalle ? `<p>${esc(p.detalle)}</p>` : ''}</div>
    </li>`).join('');

  /* ---------- Vestimenta ---------- */
  const V = C.vestimenta || {};
  $('#tips').innerHTML = (V.tips || []).map(t => `<li>${esc(t)}</li>`).join('');
  const paleta = V.paleta || [];
  if (!paleta.length) $('.paleta-box').hidden = true;
  $('#paleta').innerHTML = paleta.map(c => {
    const color = /^#[0-9a-f]{3,8}$/i.test(c.color) ? c.color : '#eeeeee';
    return `<li><span class="muestra" style="background:${color}"></span>${esc(c.nombre)}</li>`;
  }).join('');

  /* ---------- Regalos ---------- */
  const datos = (C.regalos?.datos || []).filter(d => d && d.valor);
  if (datos.length) {
    const ul = $('#datos');
    ul.hidden = false;
    ul.innerHTML = datos.map((d, i) => `<li><span>${esc(d.etiqueta)}</span><strong>${esc(d.valor)}</strong><button class="btn btn-borde btn-chico" type="button" data-copiar="${i}" data-t="Copiar">Copiar</button></li>`).join('');
    ul.addEventListener('click', e => {
      const b = e.target.closest('[data-copiar]');
      if (b) copiar(String(datos[b.dataset.copiar].valor), b);
    });
  }
  if (!C.regalos?.texto && !datos.length) $('#regalos').hidden = true;

  /* ---------- Fondos alternados entre secciones visibles ---------- */
  document.querySelectorAll('main > .band:not(.cielo):not([hidden])').forEach((s, i) => s.classList.add(i % 2 ? 'lino' : 'papel'));

  /* ---------- Confirmación por WhatsApp ---------- */
  const form = $('#rsvp-form');
  const maxPersonas = pases || C.rsvp?.maxPersonas || 4;
  $('#r-personas').innerHTML = Array.from({ length: maxPersonas }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
  $('#r-personas').value = String(pases || 1);
  form.addEventListener('change', e => {
    if (e.target.name === 'asiste') $('#campo-personas').hidden = e.target.value !== 'si';
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nombre = $('#r-nombre').value.trim();
    if (!nombre) { $('#r-error').hidden = false; $('#r-nombre').focus(); return; }
    $('#r-error').hidden = true;
    const viene = form.elements.asiste.value === 'si';
    const n = Number($('#r-personas').value) || 1;
    const nota = $('#r-mensaje').value.trim();
    const fecha = String(C.fechaTexto || '').toLowerCase();
    const texto = `Hola ${N.el} y ${N.ella}, soy ${nombre}. ` +
      (viene ? `¡Confirmo que voy a su boda del ${fecha}!${n > 1 ? ` Vamos ${n} personas.` : ''}`
             : 'Lamentablemente no podré acompañarlos en su boda, pero les mando un abrazo enorme.') +
      (nota ? `\n\n${nota}` : '');
    const numero = String(C.rsvp?.whatsapp || '').replace(/\D/g, '');
    $('#r-texto').textContent = texto;
    $('#r-wa').href = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
    $('#r-listo').hidden = false;
    $('#r-copiar').onclick = e2 => copiar(texto, e2.currentTarget);
    $('#r-listo').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'nearest' });
  });

  /* ---------- Flores del campo (dibujadas con semilla fija) ---------- */
  const semilla = n => { let s = n; return () => (s = s * 16807 % 2147483647) / 2147483647; };

  const pradera = (sel, { n, x0, x1, y0, y1, seed, evitar }) => {
    const g = $(sel);
    if (!g) return;
    const r = semilla(seed);
    const puntos = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
      const p = { x, y, k: r(), h: r(), t: r() };
      if (!(evitar && evitar(x, y))) puntos.push(p);
    }
    puntos.sort((a, b) => a.y - b.y);
    g.innerHTML = puntos.map(({ x, y, k, h, t }) => {
      const e = 0.55 + (y - y0) / (y1 - y0) * 0.75;
      const alto = (10 + h * 14) * e;
      const tx = x + (t - 0.5) * 6 * e, ty = y - alto;
      if (k > 0.86) {
        return `<path d="M${f1(x)} ${f1(y)}q-3 ${f1(-alto * .6)} -6 ${f1(-alto * .7)}M${f1(x)} ${f1(y)}q1 ${f1(-alto * .7)} 2 ${f1(-alto)}M${f1(x)} ${f1(y)}q3 ${f1(-alto * .5)} 7 ${f1(-alto * .6)}" stroke="#86a96b" stroke-width="${f1(1.3 * e)}" fill="none" stroke-linecap="round"/>`;
      }
      const tallo = `<path d="M${f1(x)} ${f1(y)}Q${f1(x + (t - 0.5) * 2)} ${f1(y - alto / 2)} ${f1(tx)} ${f1(ty)}" stroke="#7f9f65" stroke-width="${f1(1.3 * e)}" fill="none"/>`;
      let flor;
      if (k < 0.3) flor = `<use href="#margarita" transform="translate(${f1(tx)} ${f1(ty)}) scale(${e.toFixed(2)})"/>`;
      else if (k < 0.55) flor = `<circle cx="${f1(tx)}" cy="${f1(ty)}" r="${f1(3.4 * e)}" fill="#f1bdb8"/><circle cx="${f1(tx - .6 * e)}" cy="${f1(ty + .6 * e)}" r="${f1(1.4 * e)}" fill="#e39f9a"/>`;
      else if (k < 0.72) flor = `<g fill="#cbbbe4">${[0, 1, 2].map(j => `<ellipse cx="${f1(tx)}" cy="${f1(ty + j * 3.2 * e)}" rx="${f1(1.8 * e)}" ry="${f1(2.6 * e)}"/>`).join('')}</g>`;
      else flor = `<circle cx="${f1(tx)}" cy="${f1(ty)}" r="${f1(2.8 * e)}" fill="#f3d77c"/>`;
      return tallo + flor;
    }).join('');
  };

  // Camino de pasto hacia el arco: no ponerle flores encima
  const camino = (x, y) => y > 372 && Math.abs(x - 720) < 18 + (y - 376) / 64 * 112;
  pradera('#flores-hero', { n: 300, x0: 0, x1: 1440, y0: 345, y1: 446, seed: 7, evitar: camino });
  pradera('#flores-sobre', { n: 170, x0: 0, x1: 1440, y0: 176, y1: 266, seed: 12 });
  pradera('#flores-pie', { n: 150, x0: 0, x1: 1440, y0: 52, y1: 106, seed: 5 });

  // Pétalos sobre el camino
  {
    const r = semilla(33);
    let html = '';
    for (let i = 0; i < 36; i++) {
      const t = r(), y = 380 + t * 58, ancho = 15 + (y - 376) / 64 * 105;
      const x = 720 + (r() - 0.5) * 2 * ancho * 0.8;
      html += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(1.6 + t * 1.6)}" ry="${f1(1 + t * 0.9)}" fill="${r() < 0.6 ? '#f1bdb8' : '#fffaf2'}" transform="rotate(${Math.round(r() * 180)} ${f1(x)} ${f1(y)})"/>`;
    }
    $('#petalos').innerHTML = html;
  }

  // Guirnalda del arco
  {
    const r = semilla(91);
    const tonos = [['#f1bdb8', '#e2a09b'], ['#fffaf2', '#eadcc4'], ['#f6d1ae', '#e8b98e'], ['#f1bdb8', '#e2a09b']];
    let hojas = '';
    const flores = [];
    const punto = (x, y, sz) => {
      for (let j = 0; j < 2; j++) {
        const hx = x + (r() - 0.5) * 14, hy = y + (r() - 0.5) * 12;
        hojas += `<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(sz * 1.4)}" ry="${f1(sz * 0.55)}" fill="${r() < 0.5 ? '#9cbc80' : '#b4d098'}" transform="rotate(${Math.round(r() * 360)} ${f1(hx)} ${f1(hy)})"/>`;
      }
      const [c, sombra] = tonos[Math.floor(r() * tonos.length)];
      flores.push({ x: x + (r() - 0.5) * 6, y: y + (r() - 0.5) * 6, sz, c, sombra });
    };
    for (let i = 0; i < 32; i++) {
      const th = Math.PI * (1.04 + r() * 0.66), rad = 69 + (r() - 0.5) * 10;
      punto(720 + Math.cos(th) * rad, 252 + Math.sin(th) * rad, 4 + r() * 4);
    }
    for (let i = 0; i < 10; i++) punto(789 + (r() - 0.5) * 10, 250 + r() * r() * 90, 3.5 + r() * 3);
    for (let i = 0; i < 6; i++) punto(651 + (r() - 0.5) * 10, 250 + r() * 34, 3 + r() * 2.5);
    for (let i = 0; i < 7; i++) punto(651 + (r() - 0.5) * 22, 368 + r() * 10, 3 + r() * 2.5);
    for (let i = 0; i < 7; i++) punto(789 + (r() - 0.5) * 22, 368 + r() * 10, 3 + r() * 2.5);
    flores.sort((a, b) => a.y - b.y);
    $('#flores-arco').innerHTML = hojas + flores.map(f =>
      `<circle cx="${f1(f.x)}" cy="${f1(f.y)}" r="${f1(f.sz)}" fill="${f.c}"/><circle cx="${f1(f.x - f.sz * .25)}" cy="${f1(f.y + f.sz * .25)}" r="${f1(f.sz * .45)}" fill="${f.sombra}"/>`
    ).join('');
  }
}
