/* Invitación de boda — lógica de la página.
   Los datos se editan en js/config.js; las ilustraciones salen de js/acuarela.js. */
{
  const C = window.BODA || {};
  const A = window.Acuarela;
  const N = C.novios || { el: 'Marco', ella: 'Fabiana', iniciales: ['M', 'F'] };
  const $ = s => document.querySelector(s);
  const raiz = document.documentElement;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const enlace = v => /^(https?:\/\/|assets\/|\.\/)/.test(String(v || '')) ? esc(v) : '';
  const get = ruta => ruta.split('.').reduce((o, k) => (o == null ? o : o[k]), C);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const q = new URLSearchParams(location.search);
  const vistaOG = q.get('vista') === 'og';
  const CLAVE = 'boda-sobre-abierto';
  const guardar = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };
  const leer = k => { try { return sessionStorage.getItem(k); } catch { return null; } };

  raiz.classList.add('revela');
  if (vistaOG) raiz.classList.add('og');

  /* ---------- Textos desde config.js ---------- */
  const PD = C.porDefinir || 'Por definir';
  document.querySelectorAll('[data-c]').forEach(el => {
    const v = get(el.dataset.c);
    if (v) el.textContent = v;
    else if (el.dataset.pd) el.textContent = el.dataset.pd;
  });
  if (C.rsvp?.fechaLimite) $('#limite').textContent = `Confírmanos antes del ${C.rsvp.fechaLimite}.`;
  document.title = `Boda ${N.el} y ${N.ella}`;
  if (C.notaEjemplo) $('#aviso').hidden = false;

  /* ---------- Invitado: ?invitado=Familia%20Pérez&pases=3 ---------- */
  const invitado = (q.get('invitado') || '').trim().slice(0, 80);
  const pases = Math.min(Math.max(parseInt(q.get('pases'), 10) || 0, 0), 20);
  if (invitado) {
    $('#sobre-para').textContent = invitado;
    $('#r-nombre').value = invitado;
  }

  /* ---------- Ilustraciones ---------- */
  const cache = new Map();
  const paletaMed = ['#ffd3df', '#d4f0c8', '#ffe9a8', '#cfeafc', '#ffd9c7', '#e5d8ff'];
  const crear = clave => {
    const [tipo, arg, arg2] = clave.split(':');
    switch (tipo) {
      case 'campo': return A.campo[arg]();
      case 'esquina': return A.esquina(+arg, arg2 !== '0');
      case 'ramita': return A.ramita(+arg);
      case 'ramitaLacre': return A.ramitaLacre();
      case 'corona': return A.corona(+arg);
      case 'forro': return A.forro();
      case 'panorama': return A.panorama();
      case 'vineta': return A.vinetas[arg]();
      case 'medallon': return A.medallon(paletaMed[+arg % paletaMed.length], +arg + 3);
      case 'muestra': return A.muestra((C.vestimenta?.paleta?.[+arg]?.color) || '#eeeeee', +arg + 5);
      default: return '';
    }
  };
  const pintar = raizDom => {
    raizDom.querySelectorAll('img[data-arte]:not([src])').forEach(img => {
      const clave = img.dataset.arte;
      if (!cache.has(clave)) {
        const svg = crear(clave);
        if (!svg) return;
        cache.set(clave, A.url(svg));
      }
      img.decoding = 'async';
      img.src = cache.get(clave);
    });
  };

  /* Borde de papel hecho a mano para la tarjeta */
  {
    const r = A.azar(31);
    const p = [];
    for (let x = 0; x < 100; x += 4 + r() * 5) p.push(`${x.toFixed(1)}% ${(r() * 0.7).toFixed(2)}%`);
    for (let y = 0; y < 100; y += 3 + r() * 4) p.push(`${(99.3 + r() * 0.7).toFixed(2)}% ${y.toFixed(1)}%`);
    for (let x = 100; x > 0; x -= 4 + r() * 5) p.push(`${x.toFixed(1)}% ${(99.3 + r() * 0.7).toFixed(2)}%`);
    for (let y = 100; y > 0; y -= 3 + r() * 4) p.push(`${(r() * 0.7).toFixed(2)}% ${y.toFixed(1)}%`);
    $('#tarjeta').style.clipPath = `polygon(${p.join(',')})`;
  }

  /* Lacre con iniciales: entero y en dos mitades para cuando se rompe */
  const lacre = mitad => {
    const r = A.azar(23);
    const borde = A.mancha(50, 50, 45, 44, r, 14, 0.1) + A.mancha(84, 71, 9, 7, r, 7, 0.3) + A.mancha(20, 79, 7, 6, r, 7, 0.3);
    const id = 'lac-' + (mitad || 'e');
    const ini = N.iniciales || [N.el?.[0] || '', N.ella?.[0] || ''];
    const corte = mitad === 'i' ? 'M0 0H52L46 28L56 50L45 72L51 100H0Z' : 'M52 0H100V100H51L45 72L56 50L46 28Z';
    const letras = (dx, dy, color, op) =>
      `<g transform="translate(${dx} ${dy})" fill="${color}" fill-opacity="${op}" font-family="Great Vibes, cursive" font-size="32" text-anchor="middle"><text x="35" y="62">${esc(ini[0])}</text><text x="66" y="62">${esc(ini[1])}</text></g>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
      <radialGradient id="${id}-g" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#ffb3c8"/><stop offset=".5" stop-color="#ec5a87"/><stop offset="1" stop-color="#c93466"/></radialGradient>
      <filter id="${id}-s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.2" flood-color="#8a1f45" flood-opacity=".35"/></filter>
      ${mitad ? `<clipPath id="${id}-c"><path d="${corte}"/></clipPath>` : ''}
    </defs><g${mitad ? ` clip-path="url(#${id}-c)"` : ''}>
      <path d="${borde}" fill="url(#${id}-g)" filter="url(#${id}-s)"/>
      <circle cx="50" cy="50" r="31" fill="none" stroke="#a82352" stroke-opacity=".45" stroke-width="2.6"/>
      <circle cx="49.2" cy="49.2" r="31" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1"/>
      <circle cx="50" cy="50" r="27" fill="#e04b7c" opacity=".3"/>
      ${letras(0.8, 1, '#8a1f45', 0.55)}${letras(0, 0, '#ffe8ef', 0.97)}
      <path d="M50 57.5s-4.2-2.6-4.2-5.6a2.2 2.2 0 0 1 4.2-1 2.2 2.2 0 0 1 4.2 1c0 3-4.2 5.6-4.2 5.6z" fill="#ffe8ef" fill-opacity=".95"/>
      <ellipse cx="34" cy="27" rx="12" ry="5" fill="#fff" opacity=".24" transform="rotate(-30 34 27)"/>
    </g></svg>`;
  };
  $('#lacre').innerHTML = `<img class="ramita-lacre" data-arte="ramitaLacre" alt=""><div class="sello-entero">${lacre()}</div><div class="sello-medio sello-i">${lacre('i')}</div><div class="sello-medio sello-d">${lacre('d')}</div>`;

  /* ---------- Toques collage: muñecos de papel, letras de colores, garabatos y banderines ---------- */
  const TINTA = '#2b2b2b';
  const munecos = () => `<svg viewBox="0 0 200 200" class="hierve" aria-hidden="true">
    <ellipse cx="100" cy="189" rx="82" ry="6" fill="#000" opacity=".08"/>
    <g class="m-ella">
      <path d="M150 54C170 72 177 120 169 170L151 172C157 130 151 92 141 62Z" fill="url(#p-encaje)" stroke="${TINTA}" stroke-width="1"/>
      <path d="M114 68C112 44 128 37 140 38C156 39 166 51 163 72C162 88 166 98 160 104L118 104C112 96 115 84 114 68Z" fill="#8a5a3a" stroke="${TINTA}" stroke-width="1.3"/>
      <path d="M124 116Q138 110 152 116L178 180Q138 192 98 180Z" fill="url(#p-flores)" stroke="${TINTA}" stroke-width="1.5"/>
      <path d="M126 98Q138 92 150 98L152 120Q138 125 124 120Z" fill="#fffdf8" stroke="${TINTA}" stroke-width="1.5"/>
      <ellipse cx="127" cy="186" rx="6.5" ry="3.2" fill="#ff8fb0" stroke="${TINTA}" stroke-width="1"/>
      <ellipse cx="149" cy="186" rx="6.5" ry="3.2" fill="#ff8fb0" stroke="${TINTA}" stroke-width="1"/>
      <path d="M127 103L105 128" stroke="${TINTA}" stroke-width="2.3" stroke-linecap="round"/>
      <g class="m-brazo-ella">
        <path d="M149 103L170 80" stroke="${TINTA}" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M167 80l-4-8M171 78l1-9M174 81l7-5" stroke="#3bb273" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="165" cy="70" r="5" fill="#ff5c8a" stroke="${TINTA}" stroke-width="1"/>
        <circle cx="175" cy="70" r="4.6" fill="#ffd23f" stroke="${TINTA}" stroke-width="1"/>
        <circle cx="170" cy="63" r="4.8" fill="#ff9f43" stroke="${TINTA}" stroke-width="1"/>
      </g>
      <g class="m-cabeza-ella">
        <circle cx="138" cy="67" r="22" fill="#f8d9c4" stroke="${TINTA}" stroke-width="1.5"/>
        <path d="M116 64C117 47 129 41 141 43C153 44 160 53 160 64C152 55 141 51 131 53C124 55 120 59 116 64Z" fill="#8a5a3a" stroke="${TINTA}" stroke-width="1.2"/>
        <circle cx="131" cy="69" r="1.8" fill="${TINTA}"/><circle cx="146" cy="69" r="1.8" fill="${TINTA}"/>
        <path d="M128.5 65.5l-2.2-2M148.5 65.5l2.2-2" stroke="${TINTA}" stroke-width="1" stroke-linecap="round"/>
        <path d="M133.5 77q4.5 4.5 9 0" stroke="${TINTA}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <circle cx="125" cy="76" r="3.8" fill="#ff8fb0" opacity=".7"/><circle cx="151" cy="76" r="3.8" fill="#ff8fb0" opacity=".7"/>
        <g stroke="${TINTA}" stroke-width=".8"><circle cx="122" cy="51" r="3.3" fill="#ff8fb0"/><circle cx="129" cy="46" r="3.1" fill="#fffdf8"/><circle cx="137" cy="44" r="3.3" fill="#ffd23f"/><circle cx="145" cy="45" r="3.1" fill="#7cc8ff"/><circle cx="152" cy="49" r="3.3" fill="#ff8fb0"/></g>
      </g>
    </g>
    <g class="m-el">
      <path d="M52 138L52 181L60 181L61 144L64 144L65 181L73 181L72 138Z" fill="url(#p-rayas)" stroke="${TINTA}" stroke-width="1.3"/>
      <ellipse cx="55" cy="184" rx="6.5" ry="3.2" fill="#8a6447" stroke="${TINTA}" stroke-width="1"/>
      <ellipse cx="70" cy="184" rx="6.5" ry="3.2" fill="#8a6447" stroke="${TINTA}" stroke-width="1"/>
      <path d="M44 100Q62 90 80 100L84 142Q62 148 40 142Z" fill="url(#p-rayas)" stroke="${TINTA}" stroke-width="1.5"/>
      <path d="M56 96L62 113L68 96Z" fill="#fff" stroke="${TINTA}" stroke-width="1"/>
      <path d="M56 99L62 102.5L56 106ZM68 99L62 102.5L68 106Z" fill="url(#p-lunares)" stroke="${TINTA}" stroke-width=".9"/>
      <circle cx="75" cy="110" r="3" fill="#ff5c8a" stroke="${TINTA}" stroke-width=".8"/>
      <path d="M80 105L101 128" stroke="${TINTA}" stroke-width="2.3" stroke-linecap="round"/>
      <circle cx="103" cy="129" r="3.6" fill="#f8d9c4" stroke="${TINTA}" stroke-width="1"/>
      <g class="m-brazo-el">
        <path d="M45 105L26 79" stroke="${TINTA}" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="25" cy="77" r="3.6" fill="#f8d9c4" stroke="${TINTA}" stroke-width="1"/>
      </g>
      <g class="m-cabeza-el">
        <circle cx="62" cy="65" r="22" fill="#f8d9c4" stroke="${TINTA}" stroke-width="1.5"/>
        <path d="M40 61C40 45 52 39 64 40C76 41 84 49 84 59L80 55L76 59L72 52L66 57L60 50L54 57L48 52L44 59Z" fill="#5c3c28" stroke="${TINTA}" stroke-width="1.2" stroke-linejoin="round"/>
        <circle cx="55" cy="69" r="1.8" fill="${TINTA}"/><circle cx="70" cy="69" r="1.8" fill="${TINTA}"/>
        <path d="M57.5 77q4.5 4.5 9 0" stroke="${TINTA}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <circle cx="49" cy="76" r="3.8" fill="#ff8fb0" opacity=".6"/><circle cx="75" cy="76" r="3.8" fill="#ff8fb0" opacity=".6"/>
      </g>
    </g>
  </svg>`;
  document.querySelectorAll('[data-munecos]').forEach(el => { el.innerHTML = munecos(); });

  // Letras de colores recortadas, cada una con su tamaño, giro y temblor
  const COLORES_LOCOS = ['#e63973', '#1f8fe0', '#f07d00', '#2a9d55', '#8a4fd8', '#d63a3a'];
  document.querySelectorAll('.loco').forEach((el, n) => {
    const texto = el.textContent.trim();
    const r = A.azar(40 + n * 3);
    el.setAttribute('aria-label', texto);
    el.innerHTML = texto.split(' ').map(palabra => `<span class="palabra" aria-hidden="true">${[...palabra].map(ch =>
      `<span class="lt f${r() < 0.4 ? 1 : 0}" style="--c:${COLORES_LOCOS[Math.floor(r() * COLORES_LOCOS.length)]};--g:${((r() - 0.5) * 14).toFixed(1)}deg;--y:${((r() - 0.5) * 0.14).toFixed(2)}em;--e:${(0.88 + r() * 0.3).toFixed(2)};--dl:${(-r() * 0.9).toFixed(2)}s">${esc(ch)}</span>`).join('')}</span>`).join(' ');
  });

  // Garabatos alrededor de la tarjeta (aparecen al abrir)
  {
    const g = {
      estrella: c => `<svg viewBox="0 0 40 40"><path d="M20 3L24.5 15L37 15.5L27 23.5L31 36L20 28.5L9 36L13 23.5L3 15.5L15.5 15Z" fill="${c}" stroke="${TINTA}" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
      corazon: c => `<svg viewBox="0 0 40 36"><path d="M20 33C9 25 3 19 3 11.5 3 6 7 2.5 12 2.5c3.4 0 6.2 1.8 8 4.6C21.8 4.3 24.6 2.5 28 2.5c5 0 9 3.5 9 9 0 7.5-6 13.5-17 21.5Z" fill="${c}" stroke="${TINTA}" stroke-width="1.6"/></svg>`,
      flor: c => `<svg viewBox="0 0 40 40"><g fill="${c}" stroke="${TINTA}" stroke-width="1.4">${[0, 72, 144, 216, 288].map(a => `<circle cx="20" cy="10" r="7" transform="rotate(${a} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="5" fill="#ffd23f" stroke="${TINTA}" stroke-width="1.4"/></svg>`,
      espiral: () => `<svg viewBox="0 0 40 40"><path d="M20 20c0-3 4-3 4 0s-5 6-8 3-1-10 5-10 10 6 8 12-10 9-15 5" fill="none" stroke="${TINTA}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
      rayitos: () => `<svg viewBox="0 0 40 40"><path d="M8 30L16 22M14 34L22 26M4 22L10 16" stroke="${TINTA}" stroke-width="2" stroke-linecap="round"/></svg>`
    };
    const lista = [
      ['estrella', '#ffd23f', '-11%', '6%', 38, 0.9], ['corazon', '#ff5c8a', '103%', '18%', 34, 1.1], ['espiral', '', '-9%', '44%', 34, 1.3],
      ['flor', '#7cc8ff', '102%', '50%', 36, 1.5], ['corazon', '#ff9f43', '-12%', '76%', 28, 1.7], ['estrella', '#b48dff', '104%', '84%', 30, 1.9], ['rayitos', '', '97%', '-3%', 30, 2.1]
    ];
    $('#garabatos').innerHTML = lista.map(([tipo, c, x, y, w, dl]) => `<span class="garabato hierve" style="left:${x};top:${y};--w:${w}px;--dl:${dl}s">${g[tipo](c)}</span>`).join('');
  }

  // Banderines de papel estampado
  {
    const papeles = ['p-lunares', 'p-rayas', 'p-sol', 'p-cuadros', 'p-coral', 'p-flores'];
    const n = 21;
    let flags = '';
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = t * 1000, y = 8 + 4 * 34 * t * (1 - t);
      flags += `<g class="bandera" style="--dl:${(-(i % 4) * 0.25).toFixed(2)}s"><path d="M${(x - 19).toFixed(1)} ${y.toFixed(1)}L${(x + 19).toFixed(1)} ${(y + 1).toFixed(1)}L${(x + 1).toFixed(1)} ${(y + 44).toFixed(1)}Z" fill="url(#${papeles[i % papeles.length]})" stroke="${TINTA}" stroke-width="1.4" stroke-linejoin="round"/></g>`;
    }
    const ban = `<svg viewBox="0 0 1000 70" preserveAspectRatio="xMidYMin slice" class="hierve"><path d="M-10 6Q500 82 1010 6" fill="none" stroke="${TINTA}" stroke-width="1.6"/>${flags}</svg>`;
    document.querySelectorAll('.banderines').forEach(el => { el.innerHTML = ban; });
  }

  pintar($('#inicio'));

  /* ---------- Mariposas ---------- */
  const COLORES_ALA = [['#ffd23f', '#ffb020'], ['#ff8fb0', '#ff5c8a'], ['#7cc8ff', '#4fa8f0'], ['#ffb27a', '#ff8a4d'], ['#c6a8ff', '#a582f5']];
  const mariposaSVG = ([a, b]) => `<svg viewBox="-16 -13 32 26" aria-hidden="true">
    <g class="ala ala-i"><path d="M-1 -1C-6 -12 -15 -12 -14 -5C-13 0 -7 1 -1 0Z" fill="${a}"/><path d="M-1 1C-7 2 -12 7 -9 10C-6 12 -2 7 -1 2Z" fill="${b}"/><circle cx="-9" cy="-6" r="1.4" fill="#fff" opacity=".7"/></g>
    <g class="ala ala-d"><path d="M1 -1C6 -12 15 -12 14 -5C13 0 7 1 1 0Z" fill="${a}"/><path d="M1 1C7 2 12 7 9 10C6 12 2 7 1 2Z" fill="${b}"/><circle cx="9" cy="-6" r="1.4" fill="#fff" opacity=".7"/></g>
    <path d="M0 -5C.8 -2 .8 5 0 8C-.8 5 -.8 -2 0 -5Z" fill="#8b7655"/><path d="M0 -5C-1 -8 -3 -10 -4 -11M0 -5C1 -8 3 -10 4 -11" stroke="#8b7655" stroke-width=".5" fill="none"/></svg>`;
  const vuelos = [];
  const soltar = (cont, n, semilla, escala = 1, yMin = 0.04) => {
    if (!cont || quieto) return;
    const lanzar = () => {
      cont.querySelectorAll('.mariposa').forEach(m => m.remove());
      const W = cont.clientWidth, H = cont.clientHeight;
      if (!W || !H) return;
      const r = A.azar(semilla);
      let ruta = null;
      for (let i = 0; i < n; i++) {
        const m = document.createElement('div');
        m.className = 'mariposa';
        m.innerHTML = mariposaSVG(COLORES_ALA[(i + semilla) % COLORES_ALA.length]);
        m.querySelectorAll('.ala').forEach(a => { a.style.animationDuration = `${0.22 + r() * 0.12}s`; });
        cont.append(m);
        // de dos en dos: la segunda sigue a la primera, un poco desfasada
        const enPareja = i % 2 === 1 && ruta;
        const pts = enPareja ? ruta.map(([x, y]) => [x + 24 + r() * 10, y + 14 - r() * 20]) : [];
        if (!enPareja) {
          for (let k = 0; k < 7; k++) pts.push([W * (0.04 + r() * 0.9), H * (yMin + r() * (0.9 - yMin))]);
          pts.push(pts[0]);
          ruta = pts;
        }
        const kf = pts.map((p, k) => {
          const sig = pts[Math.min(k + 1, pts.length - 1)];
          const dir = sig[0] < p[0] ? -1 : 1;
          return { transform: `translate(${p[0].toFixed(0)}px,${p[1].toFixed(0)}px) rotate(${(r() - 0.5) * 24}deg) scale(${(dir * escala).toFixed(2)},${escala})` };
        });
        const dur = enPareja ? vuelos[vuelos.length - 1].dur : 15000 + r() * 8000;
        const des = enPareja ? vuelos[vuelos.length - 1].des + 350 : -r() * 8000;
        vuelos.push({ cont, dur, des, anim: m.animate(kf, { duration: dur, iterations: Infinity, easing: 'ease-in-out', delay: des }) });
      }
    };
    lanzar();
    let t = 0;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(lanzar, 300); });
  };
  // Pausar mariposas cuando no se ven
  const vigiaVuelo = 'IntersectionObserver' in window ? new IntersectionObserver(entradas => {
    entradas.forEach(e => vuelos.filter(v => v.cont === e.target).forEach(v => (e.isIntersecting ? v.anim.play() : v.anim.pause())));
  }) : null;
  soltar($('#vuelo'), 4, 4);
  soltar($('#vuelo-tarjeta'), 1, 9, 0.6, 0.5);
  if (vigiaVuelo) { vigiaVuelo.observe($('#vuelo')); vigiaVuelo.observe($('#vuelo-tarjeta')); }

  /* ---------- Parallax y leve inclinación de la tarjeta ---------- */
  const arte = $('#t-arte');
  arte.querySelectorAll('.capa').forEach(c => c.style.setProperty('--k', c.dataset.p));
  if (conMouse && !quieto) {
    let pend = 0;
    addEventListener('pointermove', e => {
      cancelAnimationFrame(pend);
      pend = requestAnimationFrame(() => {
        const mx = (e.clientX / innerWidth - 0.5) * 2, my = (e.clientY / innerHeight - 0.5) * 2;
        arte.style.setProperty('--mx', (-mx).toFixed(3));
        arte.style.setProperty('--my', (-my).toFixed(3));
        if ($('#inicio').classList.contains('abierta')) $('#tarjeta').style.transform = `perspective(1400px) rotateY(${(mx * 2.4).toFixed(2)}deg) rotateX(${(-my * 2.4).toFixed(2)}deg)`;
      });
    });
    $('#tarjeta').style.transition = 'transform .9s cubic-bezier(.22,1,.36,1)';
  }

  /* ---------- Pétalos que caen suaves sobre la portada ---------- */
  const PETALO = c => `<svg viewBox="-8 -8 16 16"><path d="M0 -7C5 -5 6 3 0 7C-6 3 -5 -5 0 -7Z" fill="${c}"/><path d="M0 -5V5" stroke="#fff" stroke-width=".6" opacity=".5"/></svg>`;
  const CORAZON = c => `<svg viewBox="0 0 24 22"><path d="M12 21C5 16.2 1.5 12.6 1.5 8.2 1.5 4.6 4.2 2 7.4 2c2 0 3.6 1 4.6 2.6C13 3 14.6 2 16.6 2c3.2 0 5.9 2.6 5.9 6.2 0 4.4-3.5 8-10.5 12.8Z" fill="${c}"/></svg>`;
  const VIVOS = ['#ff8fb0', '#ff5c8a', '#ffc2d1', '#ffffff', '#ffb27a', '#ff7a7a'];
  if (!quieto) {
    const flotan = $('#flotan');
    const r = A.azar(17);
    const medir = () => flotan.style.setProperty('--h', `${flotan.clientHeight + 60}px`);
    medir();
    addEventListener('resize', medir);
    for (let i = 0; i < 16; i++) {
      const p = document.createElement('div');
      p.className = 'pf';
      p.innerHTML = i % 5 === 4 ? CORAZON(VIVOS[i % 3]) : PETALO(VIVOS[i % VIVOS.length]);
      p.style.cssText = `--x:${Math.round(r() * 100)}vw;--dx:${Math.round((r() - 0.5) * 160)}px;--r:${Math.round((r() - 0.5) * 900)}deg;--t:${(10 + r() * 9).toFixed(1)}s;--d:${(-r() * 18).toFixed(1)}s;--s:${Math.round(10 + r() * 9)}px`;
      flotan.append(p);
    }
  }

  /* Ráfaga de corazones y pétalos desde un punto */
  const rafaga = (x, y, n = 14) => {
    if (quieto) return;
    const cont = $('#petalos');
    for (let i = 0; i < n; i++) {
      const p = document.createElement('div');
      p.className = 'petalo';
      p.innerHTML = i % 3 ? CORAZON(VIVOS[i % 3]) : PETALO(VIVOS[(i + 2) % VIVOS.length]);
      cont.append(p);
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, d = 60 + Math.random() * 110, s = 0.6 + Math.random() * 0.9;
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      p.animate([
        { transform: `translate(${x - 8}px,${y - 8}px) scale(.2) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${x - 8 + dx}px,${y - 8 + dy}px) scale(${s}) rotate(${(Math.random() - 0.5) * 90}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${x - 8 + dx * 1.2}px,${y - 8 + dy + 70}px) scale(${s * 0.9}) rotate(${(Math.random() - 0.5) * 180}deg)`, opacity: 0 }
      ], { duration: 1400 + Math.random() * 700, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' })
        .finished.then(() => p.remove(), () => p.remove());
    }
  };
  $('#tarjeta').addEventListener('click', e => {
    if (!$('#inicio').classList.contains('abierta')) return;
    rafaga(e.clientX, e.clientY, 12);
  });

  /* ---------- Pétalos al abrir ---------- */
  const lluvia = rect => {
    if (quieto) return;
    const cont = $('#petalos');
    const W = innerWidth, H = innerHeight;
    for (let i = 0; i < 36; i++) {
      const p = document.createElement('div');
      p.className = 'petalo';
      p.innerHTML = i % 4 === 3 ? CORAZON(VIVOS[i % 3]) : PETALO(VIVOS[i % VIVOS.length]);
      cont.append(p);
      const x0 = rect.left + rect.width * (0.15 + Math.random() * 0.7), y0 = rect.top + rect.height * Math.random() * 0.3;
      const dx = (Math.random() - 0.5) * W * 0.5, dy = H * (0.6 + Math.random() * 0.5);
      const giro = (Math.random() - 0.5) * 720, s = 0.7 + Math.random() * 0.8;
      p.animate([
        { transform: `translate(${x0}px,${y0}px) rotate(0deg) scale(${s})`, opacity: 0 },
        { transform: `translate(${x0 + dx * 0.2}px,${y0 - 40 - Math.random() * 70}px) rotate(${giro * 0.2}deg) scale(${s})`, opacity: 1, offset: 0.15 },
        { transform: `translate(${x0 + dx * 0.6 + 30}px,${y0 + dy * 0.5}px) rotate(${giro * 0.6}deg) scale(${s})`, opacity: 1, offset: 0.6 },
        { transform: `translate(${x0 + dx}px,${y0 + dy}px) rotate(${giro}deg) scale(${s})`, opacity: 0 }
      ], { duration: 2600 + Math.random() * 1800, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' })
        .finished.then(() => p.remove(), () => p.remove());
    }
  };

  /* ---------- Música ---------- */
  let audio = null;
  const btnMusica = $('#musica');
  const musica = encender => {
    if (!audio) return;
    if (encender) audio.play().then(() => btnMusica.setAttribute('aria-pressed', 'true')).catch(() => {});
    else { audio.pause(); btnMusica.setAttribute('aria-pressed', 'false'); }
  };
  if (C.musica && enlace(C.musica)) {
    audio = new Audio(C.musica);
    audio.loop = true;
    btnMusica.addEventListener('click', () => musica(audio.paused));
  }

  /* ---------- Abrir el sobre ---------- */
  const apertura = $('#inicio'), escenario = $('#escenario'), wrap = $('#tarjeta-wrap'), hoja = $('#hoja');
  const correr = (el, kf, o) => el.animate(kf, { fill: 'forwards', ...o }).finished;
  const SUAVE = 'cubic-bezier(.65,0,.35,1)', SALIDA = 'cubic-bezier(.22,1,.36,1)';
  let abriendo = false, escribir = false;

  const terminar = () => {
    escenario.querySelectorAll('.pieza').forEach(p => p.remove());
    wrap.getAnimations().forEach(a => a.cancel());
    apertura.classList.add('abierta', 'florece');
    if (escribir) { $('#tarjeta').classList.add('escribe'); $('#tarjeta').classList.remove('por-escribir'); }
    raiz.classList.remove('sellado');
    hoja.hidden = false;
    $('.bajar').hidden = vistaOG;
    if (audio) btnMusica.hidden = false;
    guardar(CLAVE, '1');
    prepararHoja();
  };

  const abrir = async rapido => {
    if (abriendo) return;
    abriendo = true;
    setTimeout(prepararArte, 50);
    if (rapido || quieto) { terminar(); return; }
    musica(true);
    escribir = true;
    $('#tarjeta').classList.add('por-escribir');
    document.querySelectorAll('.fuera-sobre').forEach(el => correr(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }));
    // 1. el lacre se parte
    const entero = $('.sello-entero');
    entero.style.animation = 'none';
    entero.style.opacity = '0';
    $('.sello-i').style.opacity = '1';
    $('.sello-d').style.opacity = '1';
    correr($('.ramita-lacre'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(-12%,34%) rotate(-14deg)', opacity: 0 }], { duration: 950, easing: SALIDA });
    correr($('.sello-i'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(-30%,34%) rotate(-24deg)', opacity: 1, offset: 0.55 }, { transform: 'translate(-38%,60%) rotate(-30deg)', opacity: 0 }], { duration: 900, easing: SALIDA });
    await correr($('.sello-d'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(30%,38%) rotate(22deg)', opacity: 1, offset: 0.55 }, { transform: 'translate(38%,64%) rotate(28deg)', opacity: 0 }], { duration: 900, easing: SALIDA });
    // 2. la solapa gira sobre su bisagra
    await correr($('#solapa'), [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], { duration: 1000, easing: SUAVE });
    $('.solapa-wrap').classList.add('atras');
    // 3. la tarjeta sale mientras el sobre baja
    const piezas = [...escenario.querySelectorAll('.pieza:not(.lacre)')];
    piezas.forEach(p => correr(p, [{ transform: 'translateY(0)' }, { transform: 'translateY(26%)' }], { duration: 1300, easing: SUAVE }));
    await correr(wrap, [{ transform: 'translateY(0)' }, { transform: 'translateY(-38%)' }], { duration: 1300, easing: SUAVE });
    lluvia(wrap.getBoundingClientRect());
    // 4. el sobre se retira y la tarjeta se asienta
    piezas.forEach(p => correr(p, [{ transform: 'translateY(26%)', opacity: 1 }, { transform: 'translateY(115%)', opacity: 0 }], { duration: 1100, easing: SUAVE }));
    await correr(wrap, [{ transform: 'translateY(-38%) scale(1)' }, { transform: 'translateY(-5%) scale(1.02)', offset: 0.75 }, { transform: 'translateY(0) scale(1)' }], { duration: 1200, easing: SUAVE });
    terminar();
  };
  $('#abrir').addEventListener('click', () => abrir(false));
  $('#otra-vez').addEventListener('click', () => {
    guardar(CLAVE, null);
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    location.reload();
  });

  /* ---------- Contenido de la hoja ---------- */
  const fechaMin = String(C.fechaTexto || '').toLowerCase();
  const hora12 = h => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(h || '').trim());
    if (!m) return { t: h || '', s: '' };
    const H = +m[1];
    return { t: `${H % 12 || 12}:${m[2]}`, s: H < 12 ? 'a. m.' : 'p. m.' };
  };

  let artePreparado = false;
  function prepararArte() {
    if (artePreparado) return;
    artePreparado = true;

    // Mensaje y padres
    $('#mensaje').innerHTML = [].concat(C.textos?.mensaje || []).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('');
    const padres = [['Padres del novio', C.padres?.el], ['Padres de la novia', C.padres?.ella]].filter(([, n]) => n && n.length);
    if (padres.length) {
      $('#padres').hidden = false;
      $('#padres').innerHTML = padres.map(([t, n]) => `<div><h3>${t}</h3>${n.map(x => `<p>${esc(x)}</p>`).join('')}</div>`).join('');
    }

    // Nuestra historia (opcional)
    const historia = (C.historia || []).filter(h => h && h.titulo);
    if (historia.length) {
      $('#historia').hidden = false;
      $('#lista-historia').innerHTML = historia.map(h => `<li>${h.fecha ? `<p class="h-fecha">${esc(h.fecha)}</p>` : ''}<h3>${esc(h.titulo)}</h3>${h.texto ? `<p>${esc(h.texto)}</p>` : ''}</li>`).join('');
    }

    // Lugares
    const lugar = (l, vin) => !l ? '' : `
      <article class="lugar">
        <img class="vineta" data-arte="vineta:${vin}" alt="">
        <p class="lugar-et">${esc(l.titulo)}</p>
        <p class="lugar-hora">${esc(l.hora || 'Hora por definir')}</p>
        <p class="lugar-nombre">${esc(l.lugar || 'Lugar por definir')}</p>
        ${l.direccion ? `<p class="lugar-dir">${esc(l.direccion)}</p>` : ''}
        <div class="botones">
          ${enlace(l.mapa) ? `<a class="btn" href="${enlace(l.mapa)}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-pin"/></svg>Google Maps</a>` : ''}
          ${enlace(l.waze) ? `<a class="btn" href="${enlace(l.waze)}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-pin"/></svg>Waze</a>` : ''}
        </div>
      </article>`;
    $('#lugares').innerHTML = lugar(C.ceremonia, 'ceremonia') + lugar(C.recepcion, 'recepcion');

    // Itinerario
    const iconos = ['sol', 'anillos', 'copas', 'cubiertos', 'musica', 'corazon', 'camara'];
    const itin = (C.itinerario || []).filter(p => p && p.titulo);
    $('#dia-pendiente').hidden = itin.length > 0;
    $('#linea').innerHTML = itin.map((p, i) => {
      const h = hora12(p.hora);
      return `<li class="paso">
        <span class="med"><img data-arte="medallon:${i}" alt=""><svg aria-hidden="true"><use href="#i-${iconos.includes(p.icono) ? p.icono : 'corazon'}"/></svg></span>
        <div class="paso-txt"><p class="paso-hora">${esc(h.t)}${h.s ? `<small>${h.s}</small>` : ''}</p><h3>${esc(p.titulo)}</h3>${p.detalle ? `<p>${esc(p.detalle)}</p>` : ''}</div>
      </li>`;
    }).join('');

    // Vestimenta
    const V = C.vestimenta || {};
    $('#paleta').innerHTML = (V.paleta || []).map((c, i) => `<li><img data-arte="muestra:${i}" alt=""><span>${esc(c.nombre)}</span></li>`).join('');
    $('#consejos').innerHTML = (V.tips || []).map(t => `<li>${esc(t)}</li>`).join('');

    // Galería
    const fotos = (C.fotos || []).filter(f => f && enlace(f.src));
    if (fotos.length) {
      $('#galeria').hidden = false;
      const tira = $('#tira');
      tira.innerHTML = fotos.map(f => `<figure><img src="${enlace(f.src)}" alt="${esc(f.alt)}" loading="lazy"></figure>`).join('');
      const mover = dir => tira.scrollBy({ left: dir * tira.clientWidth * 0.8, behavior: quieto ? 'auto' : 'smooth' });
      $('#g-ant').addEventListener('click', () => mover(-1));
      $('#g-sig').addEventListener('click', () => mover(1));
      tira.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mover(-1); if (e.key === 'ArrowRight') mover(1); });
    }

    // Regalos
    const datos = (C.regalos?.datos || []).filter(d => d && d.valor);
    if (datos.length) {
      const ul = $('#datos');
      ul.hidden = false;
      ul.innerHTML = datos.map((d, i) => `<li><span>${esc(d.etiqueta)}</span><strong>${esc(d.valor)}</strong><button class="btn" type="button" data-copiar="${i}" data-t="Copiar">Copiar</button></li>`).join('');
      ul.addEventListener('click', e => { const b = e.target.closest('[data-copiar]'); if (b) copiar(String(datos[b.dataset.copiar].valor), b); });
    }

    pintar(hoja);
  }

  /* ---------- Cuenta regresiva ---------- */
  const conHora = Boolean(C.hora);
  const meta = new Date(C.hora || C.fecha);
  const fin = C.fin ? new Date(C.fin) : new Date(meta.getTime() + (conHora ? 8 : 24) * 36e5);
  const celdas = ['dias', 'horas', 'min', 'seg'].map(k => $('#c-' + k));
  let reloj = 0;
  const tick = () => {
    const d = meta - Date.now();
    if (isNaN(d)) return;
    if (d <= 0) {
      clearInterval(reloj);
      $('#coronas').hidden = true;
      $('#hoy').hidden = false;
      $('#hoy').textContent = Date.now() < fin ? '¡Hoy es el gran día!' : '¡Gracias por acompañarnos!';
      return;
    }
    const s = Math.floor(d / 1000);
    [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60]
      .forEach((v, i) => { const t = i ? String(v).padStart(2, '0') : String(v); if (celdas[i].textContent !== t) celdas[i].textContent = t; });
  };
  tick();
  reloj = setInterval(tick, 1000);

  /* ---------- Calendario ---------- */
  if (!isNaN(meta)) {
    const utc = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const titulo = `Boda de ${N.el} y ${N.ella}`;
    const sitio = [C.ceremonia?.lugar, C.ceremonia?.direccion].filter(Boolean).join(', ');
    const pagina = location.protocol.startsWith('http') ? location.href.split(/[?#]/)[0] : '';
    // Sin hora definida, el evento es de día completo (fecha local de Lima)
    const dia = d => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); return p.replace(/-/g, ''); };
    const sig = d => dia(new Date(d.getTime() + 24 * 36e5));
    const rango = conHora ? `${utc(meta)}/${utc(fin)}` : `${dia(meta)}/${sig(meta)}`;
    const g = new URL('https://calendar.google.com/calendar/render');
    g.search = new URLSearchParams({ action: 'TEMPLATE', text: titulo, dates: rango, details: pagina, location: sitio });
    $('#cal-google').href = g.toString();
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitacion de boda//ES', 'BEGIN:VEVENT',
      `UID:boda-${dia(meta)}@invitacion`, `DTSTAMP:${utc(new Date())}`,
      ...(conHora ? [`DTSTART:${utc(meta)}`, `DTEND:${utc(fin)}`] : [`DTSTART;VALUE=DATE:${dia(meta)}`, `DTEND;VALUE=DATE:${sig(meta)}`]),
      `SUMMARY:${titulo}`, `LOCATION:${sitio.replace(/([,;])/g, '\\$1')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    $('#cal-ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  }

  /* ---------- Copiar ---------- */
  async function copiar(texto, boton) {
    try { await navigator.clipboard.writeText(texto); boton.textContent = '¡Copiado!'; }
    catch { boton.textContent = 'No se pudo copiar'; }
    setTimeout(() => { boton.textContent = boton.dataset.t; }, 1800);
  }

  /* ---------- Confirmación ---------- */
  const form = $('#rsvp');
  const maxP = Math.max(1, pases || C.rsvp?.maxPersonas || 4);
  let personas = Math.min(pases || 1, maxP);
  const pintarPersonas = () => {
    $('#personas').textContent = personas;
    $('#menos').disabled = personas <= 1;
    $('#mas').disabled = personas >= maxP;
  };
  pintarPersonas();
  $('#menos').addEventListener('click', () => { personas = Math.max(1, personas - 1); pintarPersonas(); });
  $('#mas').addEventListener('click', () => { personas = Math.min(maxP, personas + 1); pintarPersonas(); });
  const pideRestr = Boolean(C.rsvp?.preguntarRestricciones);
  $('#campo-restricciones').hidden = !pideRestr;
  if (invitado && pases) {
    $('#reserva').hidden = false;
    $('#reserva').textContent = `Reservamos ${pases} ${pases === 1 ? 'lugar' : 'lugares'} para ${invitado}.`;
  }
  form.addEventListener('change', e => {
    if (e.target.name !== 'asiste') return;
    const si = e.target.value === 'si';
    $('#campo-personas').hidden = !si;
    $('#campo-restricciones').hidden = !si || !pideRestr;
  });

  const textoWA = d => `Hola ${N.el} y ${N.ella}, soy ${d.nombre}. ` +
    (d.asiste
      ? `¡Confirmo que voy a su boda del ${fechaMin}!${d.personas > 1 ? ` Vamos ${d.personas} personas.` : ''}${d.restricciones ? `\nComida: ${d.restricciones}` : ''}`
      : 'Lamentablemente no podré acompañarlos, pero les mando un abrazo enorme.') +
    (d.mensaje ? `\n\n${d.mensaje}` : '');

  const mostrarListo = (d, guardado) => {
    const texto = textoWA(d);
    form.hidden = true;
    $('#listo').hidden = false;
    $('#listo-titulo').textContent = d.asiste ? '¡Gracias!' : 'Te vamos a extrañar';
    $('#listo-texto').textContent = guardado
      ? (d.asiste ? `Recibimos tu confirmación, ${d.nombre}. ¡Te esperamos!` : `Gracias por avisarnos, ${d.nombre}.`)
      : 'Último paso: envíanos tu respuesta por WhatsApp.';
    $('#vista').hidden = guardado;
    $('#vista').textContent = texto;
    const numero = String(C.rsvp?.whatsapp || '').replace(/\D/g, '');
    $('#r-wa').hidden = guardado;
    $('#r-wa').href = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
    $('#r-copiar').hidden = guardado;
    $('#r-copiar').onclick = e => copiar(texto, e.currentTarget);
    pintar($('#listo'));
    $('#listo').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' });
    if (d.asiste) setTimeout(() => { const b = $('#listo-titulo').getBoundingClientRect(); rafaga(b.left + b.width / 2, b.top + b.height / 2, 22); }, quieto ? 0 : 650);
  };
  $('#r-editar').addEventListener('click', () => { $('#listo').hidden = true; form.hidden = false; });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const nombre = $('#r-nombre').value.trim();
    if (!nombre) { $('#e-nombre').hidden = false; $('#r-nombre').focus(); return; }
    $('#e-nombre').hidden = true;
    $('#e-envio').hidden = true;
    const asiste = form.elements.asiste.value === 'si';
    const d = {
      nombre, asiste,
      personas: asiste ? personas : 0,
      restricciones: asiste && pideRestr ? $('#r-restricciones').value.trim() : '',
      mensaje: $('#r-mensaje').value.trim(),
      invitado, pases
    };
    const destino = String(C.rsvp?.googleSheets || '').trim();
    if (!/^https:\/\//.test(destino)) { mostrarListo(d, false); return; }
    const btn = $('#r-enviar');
    btn.disabled = true;
    btn.textContent = 'Enviando…';
    try {
      // text/plain evita la verificación previa (CORS) que Apps Script no responde
      const res = await fetch(destino, { method: 'POST', body: JSON.stringify({ ...d, enviado: new Date().toISOString() }) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const j = await res.json().catch(() => ({}));
      if (j.ok === false) throw new Error(j.error || 'error');
      mostrarListo(d, true);
    } catch {
      $('#e-envio').hidden = false;
      $('#e-envio').textContent = 'No pudimos guardar tu respuesta en línea. Te dejamos el mensaje listo para WhatsApp.';
      mostrarListo(d, false);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Confirmar asistencia';
    }
  });

  /* ---------- Aparición de secciones ---------- */
  let hojaLista = false;
  function prepararHoja() {
    if (hojaLista) return;
    hojaLista = true;
    prepararArte();
    const piezas = hoja.querySelectorAll('.banda');
    if (!('IntersectionObserver' in window) || vistaOG) { piezas.forEach(p => p.classList.add('visto')); return; }
    const vigia = new IntersectionObserver(entradas => {
      entradas.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); vigia.unobserve(e.target); } });
    }, { threshold: 0.12 });
    piezas.forEach(p => vigia.observe(p));
    soltar($('#vuelo-cierre'), 4, 13, 0.8, 0.35);
    if (vigiaVuelo) vigiaVuelo.observe($('#vuelo-cierre'));
  }

  /* ---------- Arranque ---------- */
  if (vistaOG || q.has('abierta') || leer(CLAVE)) abrir(true);
  else setTimeout(prepararArte, 1500);
}
