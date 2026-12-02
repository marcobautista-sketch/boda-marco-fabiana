/* =============================================================
   Kit de acuarela en SVG
   Cada ilustración se arma con manchas irregulares semitransparentes y
   tres filtros que imitan pigmento sobre papel. Todo usa semillas fijas:
   la ilustración sale igual en cada carga y en cada celular.
   Las escenas se entregan como imágenes (blob) para que moverlas cueste poco.
   ============================================================= */
window.Acuarela = (() => {
  const r1 = n => Math.round(n * 10) / 10;
  const op = n => n.toFixed(2);

  /* Pseudoazar con semilla (Park–Miller) */
  const azar = semilla => {
    let s = (Math.abs(Math.floor(semilla * 7919)) % 2147483646) + 1;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };

  /* Mancha orgánica cerrada: puntos con temblor unidos por curvas suaves */
  const mancha = (cx, cy, rx, ry, r, puntos = 9, temblor = 0.3) => {
    const p = [];
    const giro = r() * Math.PI * 2;
    for (let i = 0; i < puntos; i++) {
      const a = giro + (i / puntos) * Math.PI * 2;
      const k = 1 - temblor / 2 + r() * temblor;
      p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
    for (let i = 0; i < puntos; i++) {
      const a = p[(i - 1 + puntos) % puntos], b = p[i], c = p[(i + 1) % puntos], e = p[(i + 2) % puntos];
      d += `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`;
    }
    return d + 'Z';
  };

  const tono = (colores, t) => colores[Math.max(0, Math.min(colores.length - 1, Math.floor(t * colores.length)))];

  /* Filtros: pigmento con borde más cargado y grano de papel, lavado difuso y temblor de tinta */
  const FILTROS = `
  <filter id="acuarela" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="11" result="onda"/>
    <feDisplacementMap in="SourceGraphic" in2="onda" scale="6" xChannelSelector="R" yChannelSelector="B" result="forma"/>
    <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="poro"/>
    <feColorMatrix in="poro" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.85 1.32" result="papel"/>
    <feComposite in="forma" in2="papel" operator="in" result="pigmento"/>
    <feMorphology in="forma" operator="erode" radius="1.1" result="dentro"/>
    <feComposite in="forma" in2="dentro" operator="out" result="borde"/>
    <feMerge><feMergeNode in="pigmento"/><feMergeNode in="borde"/></feMerge>
  </filter>
  <filter id="lavado" x="-30%" y="-40%" width="160%" height="180%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="2" seed="9" result="onda"/>
    <feDisplacementMap in="SourceGraphic" in2="onda" scale="22" xChannelSelector="G" yChannelSelector="R" result="forma"/>
    <feGaussianBlur in="forma" stdDeviation="3.2"/>
  </filter>
  <filter id="tinta" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="1" seed="3" result="onda"/>
    <feDisplacementMap in="SourceGraphic" in2="onda" scale="1.8" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`;

  const lienzo = (ancho, alto, cuerpo, ajuste = 'xMidYMax meet') =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" preserveAspectRatio="${ajuste}"><defs>${FILTROS}</defs>${cuerpo}</svg>`;

  const url = svg => URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));

  /* ---------------- Piezas ---------------- */

  /* Masa de hojas: muchas manchas; la luz viene de arriba a la derecha (sol de la escena) */
  const follaje = ({ cx, cy, rx, ry, n = 60, colores, semilla = 1, tam = [6, 14], opac = 0.55 }) => {
    const r = azar(semilla);
    let s = `<path d="${mancha(cx, cy, rx * 0.94, ry * 0.92, r, 12, 0.22)}" fill="${colores[Math.floor(colores.length / 2)]}" opacity=".32"/>`;
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
      const t = Math.min(0.99, Math.max(0, 0.48 - ((x - cx) / rx) * 0.26 + ((y - cy) / ry) * 0.3 + (r() - 0.5) * 0.34));
      const k = tam[0] + r() * (tam[1] - tam[0]);
      s += `<path d="${mancha(x, y, k, k * (0.65 + r() * 0.45), r, 6, 0.45)}" fill="${tono(colores, t)}" opacity="${op(opac * (0.7 + r() * 0.5))}"/>`;
    }
    return `<g filter="url(#acuarela)">${s}</g>`;
  };

  const sombraSuelo = (x, y, ancho, color, semilla) => {
    const r = azar(semilla);
    return `<path d="${mancha(x, y, ancho, ancho * 0.09, r, 10, 0.2)}" fill="${color}" opacity=".3" filter="url(#lavado)"/>`;
  };

  const tronco = (x, y, alto, copaY, color, r, ancho) => {
    let ramas = '';
    for (let i = 0; i < 4; i++) {
      const by = y - alto * (0.3 + r() * 0.25), dir = i % 2 ? 1 : -1;
      ramas += `<path d="M${x + 1} ${r1(by)}q${r1(dir * ancho * 0.08)} ${r1(-alto * 0.06)} ${r1(dir * ancho * (0.16 + r() * 0.1))} ${r1(-alto * (0.14 + r() * 0.08))}" stroke="${color}" stroke-width="${r1(1.4 + r() * 1.4)}" fill="none" stroke-linecap="round" opacity=".8"/>`;
    }
    return `<g filter="url(#acuarela)"><path d="M${x - 5} ${y}C${x - 3} ${r1(y - alto * 0.25)} ${x - 4} ${r1(y - alto * 0.45)} ${x - 1} ${r1(copaY)}L${x + 3} ${r1(copaY)}C${x + 5} ${r1(y - alto * 0.45)} ${x + 4} ${r1(y - alto * 0.25)} ${x + 7} ${y}Z" fill="${color}" opacity=".85"/>${ramas}</g>`;
  };

  /* Árbol frondoso */
  const arbol = ({ x, y, alto = 180, ancho = 150, colores, color = '#9a8064', semilla = 3, densidad = 1, suelo = '#8aa66c' }) => {
    const r = azar(semilla + 7);
    const copaY = y - alto * 0.62;
    return sombraSuelo(x - ancho * 0.12, y + 2, ancho * 0.48, suelo, semilla)
      + tronco(x, y, alto, copaY, color, r, ancho)
      + follaje({ cx: x, cy: copaY, rx: ancho / 2, ry: alto * 0.34, n: Math.round(150 * densidad), colores, semilla, tam: [4, 10], opac: 0.6 })
      + follaje({ cx: x - ancho * 0.22, cy: copaY + alto * 0.1, rx: ancho * 0.3, ry: alto * 0.18, n: Math.round(60 * densidad), colores: colores.slice(1), semilla: semilla + 5, tam: [3.5, 8], opac: 0.6 })
      + follaje({ cx: x + ancho * 0.2, cy: copaY - alto * 0.06, rx: ancho * 0.28, ry: alto * 0.18, n: Math.round(55 * densidad), colores: colores.slice(0, 3), semilla: semilla + 9, tam: [3.5, 8], opac: 0.55 })
      + follaje({ cx: x + ancho * 0.04, cy: copaY - alto * 0.22, rx: ancho * 0.26, ry: alto * 0.12, n: Math.round(40 * densidad), colores: colores.slice(0, 2), semilla: semilla + 13, tam: [3, 7], opac: 0.5 });
  };

  /* Molle (árbol de pimienta peruano): copa abierta y ramitas que cuelgan */
  const molle = ({ x, y, alto = 160, ancho = 130, colores, color = '#9a8064', semilla = 8, suelo = '#8aa66c' }) => {
    const r = azar(semilla);
    const copaY = y - alto * 0.66;
    let colgantes = '';
    for (let i = 0; i < 30; i++) {
      const x0 = x + (r() - 0.5) * ancho * 0.95;
      const y0 = copaY + (r() - 0.35) * alto * 0.2;
      const largo = alto * (0.12 + r() * 0.22) * (1 - Math.abs(x0 - x) / ancho);
      const c = tono(colores, 0.35 + r() * 0.6);
      for (let k = 0; k < largo; k += 3.2) {
        const s = 1.6 + r() * 1.6;
        colgantes += `<path d="${mancha(x0 + Math.sin(k * 0.3) * 1.4, y0 + k, s, s * 0.8, r, 5, 0.4)}" fill="${c}" opacity="${op(0.45 + r() * 0.3)}"/>`;
      }
    }
    return sombraSuelo(x - ancho * 0.1, y + 2, ancho * 0.5, suelo, semilla)
      + tronco(x, y, alto, copaY, color, r, ancho)
      + follaje({ cx: x, cy: copaY, rx: ancho / 2, ry: alto * 0.2, n: 120, colores, semilla: semilla + 1, tam: [3.5, 8], opac: 0.58 })
      + follaje({ cx: x + ancho * 0.12, cy: copaY - alto * 0.12, rx: ancho * 0.3, ry: alto * 0.12, n: 50, colores: colores.slice(0, 3), semilla: semilla + 2, tam: [3, 7], opac: 0.5 })
      + `<g filter="url(#acuarela)">${colgantes}</g>`;
  };

  /* Flores: hojitas + corolas (con tallo opcional) */
  const flores = ({ x, y, w, h = 30, colores, hojas, n = 40, semilla = 9, tam = [2.4, 5], tallos = false }) => {
    const r = azar(semilla);
    let s = '';
    for (let i = 0; i < n * 0.8; i++) {
      const xx = x + r() * w, yy = y - r() * h;
      s += `<path d="${mancha(xx, yy, 3 + r() * 5, 1.6 + r() * 2.4, r, 5, 0.5)}" fill="${tono(hojas, r())}" opacity=".55" transform="rotate(${Math.round(r() * 80 - 40)} ${r1(xx)} ${r1(yy)})"/>`;
    }
    for (let i = 0; i < n; i++) {
      const xx = x + r() * w, yy = y - r() * h * 1.05, k = tam[0] + r() * (tam[1] - tam[0]);
      if (tallos) s += `<path d="M${r1(xx)} ${r1(yy)}q${r1((r() - 0.5) * 4)} ${r1(k * 3)} ${r1((r() - 0.5) * 3)} ${r1(k * 5.5)}" stroke="${hojas[1]}" stroke-width=".8" fill="none" opacity=".6"/>`;
      s += `<path d="${mancha(xx, yy, k, k * 0.9, r, 6, 0.5)}" fill="${colores[Math.floor(r() * colores.length)]}" opacity=".85"/>`;
    }
    return `<g filter="url(#acuarela)">${s}</g>`;
  };

  /* Espigas de lavanda */
  const lavandas = ({ x, y, w, n = 10, alto = 30, semilla = 3, color = '#c7b6e4', tallo = '#97b27a' }) => {
    const r = azar(semilla);
    let s = '';
    for (let i = 0; i < n; i++) {
      const xx = x + r() * w, a = alto * (0.7 + r() * 0.5), inc = (r() - 0.5) * 8;
      s += `<path d="M${r1(xx)} ${y}q${r1(inc * 0.4)} ${r1(-a * 0.5)} ${r1(inc)} ${r1(-a)}" stroke="${tallo}" stroke-width=".9" fill="none"/>`;
      for (let k = 0; k < 6; k++) {
        const t = 0.55 + k * 0.08;
        s += `<path d="${mancha(xx + inc * t, y - a * t, 1.6, 2.4, r, 5, 0.4)}" fill="${color}" opacity=".8"/>`;
      }
    }
    return `<g filter="url(#acuarela)">${s}</g>`;
  };

  /* Rosa: mancha clara + centro más cargado + rizo de tinta */
  const rosa = (x, y, k, c1, c2, r) =>
    `<path d="${mancha(x, y, k, k * 0.9, r, 7, 0.25)}" fill="${c1}" opacity=".85"/>` +
    `<path d="${mancha(x - k * 0.12, y + k * 0.1, k * 0.55, k * 0.5, r, 6, 0.4)}" fill="${c2}" opacity=".6"/>` +
    `<path d="M${r1(x - k * 0.35)} ${r1(y)}q${r1(k * 0.35)} ${r1(-k * 0.45)} ${r1(k * 0.7)} 0" stroke="#a4626a" stroke-width=".6" fill="none" opacity=".45"/>`;

  /* Ramillete: hojas + rosas + florecitas, en un óvalo */
  const ramillete = ({ cx, cy, rx, ry, n = 6, P, semilla = 1, hojasN = 30 }) => {
    const r = azar(semilla);
    let s = follaje({ cx, cy, rx: rx * 1.1, ry: ry * 1.1, n: hojasN, colores: P.follaje, semilla: semilla + 3, tam: [2.6, 5.5], opac: 0.6 });
    let p = '';
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
      p += rosaGrande(x, y, 3.6 + r() * 3.4, ROSAS[Math.floor(r() * ROSAS.length)], r);
    }
    for (let i = 0; i < n * 1.5; i++) {
      const a = r() * Math.PI * 2, d = 0.6 + r() * 0.5;
      p += `<circle cx="${r1(cx + Math.cos(a) * rx * d)}" cy="${r1(cy + Math.sin(a) * ry * d)}" r="${r1(0.9 + r() * 1.1)}" fill="#fffdf6" opacity=".95"/>`;
    }
    return s + `<g filter="url(#acuarela)">${p}</g>`;
  };


  /* Rosa grande en capas: pétalos exteriores, copa, centro en espiral y brillo */
  const ROSAS = [
    ['#ffc6d4', '#ff7fa4', '#e8467a'],
    ['#ffd6c6', '#ff9a7c', '#f0645a'],
    ['#ffe6c6', '#ffbe85', '#f49650'],
    ['#fffaf7', '#ffe0e9', '#f4a9bd'],
    ['#ffbcd8', '#ff5fa0', '#d8327d']
  ];
  const rosaGrande = (x, y, k, c, r) => {
    let s = `<path d="${mancha(x, y + k * 0.05, k, k * 0.9, r, 9, 0.2)}" fill="${c[0]}" opacity=".92"/>`;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + r() * 0.5;
      s += `<path d="${mancha(x + Math.cos(a) * k * 0.5, y + Math.sin(a) * k * 0.42, k * 0.52, k * 0.38, r, 7, 0.3)}" fill="${c[i % 2 ? 0 : 1]}" opacity=".5"/>`;
    }
    s += `<path d="${mancha(x, y - k * 0.04, k * 0.56, k * 0.48, r, 8, 0.25)}" fill="${c[1]}" opacity=".82"/>`;
    s += `<path d="${mancha(x + k * 0.04, y - k * 0.08, k * 0.3, k * 0.25, r, 7, 0.3)}" fill="${c[2]}" opacity=".8"/>`;
    s += `<path d="M${r1(x - k * 0.44)} ${r1(y + k * 0.12)}q${r1(k * 0.42)} ${r1(k * 0.34)} ${r1(k * 0.84)} ${r1(-k * 0.04)}M${r1(x - k * 0.24)} ${r1(y - k * 0.1)}q${r1(k * 0.26)} ${r1(-k * 0.24)} ${r1(k * 0.5)} 0q${r1(-k * 0.1)} ${r1(k * 0.2)} ${r1(-k * 0.3)} ${r1(k * 0.12)}" stroke="${c[2]}" stroke-width="${r1(Math.max(0.6, k * 0.07))}" fill="none" opacity=".65" stroke-linecap="round"/>`;
    s += `<path d="${mancha(x + k * 0.34, y - k * 0.36, k * 0.18, k * 0.1, r, 6, 0.3)}" fill="#fff" opacity=".5"/>`;
    return s;
  };

  /* Hoja con punta y nervadura */
  const hoja = (x, y, largo, ang, color) => {
    const L = largo, W = largo * 0.32;
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${Math.round(ang)})"><path d="M0 0C${r1(L * 0.3)} ${r1(-W)} ${r1(L * 0.72)} ${r1(-W * 0.9)} ${r1(L)} 0C${r1(L * 0.72)} ${r1(W * 0.9)} ${r1(L * 0.3)} ${r1(W)} 0 0Z" fill="${color}" opacity=".88"/><path d="M${r1(L * 0.06)} 0H${r1(L * 0.88)}" stroke="#fff" stroke-opacity=".35" stroke-width="${r1(Math.max(0.5, L * 0.03))}"/></g>`;
  };

  /* Arreglo: hojas hacia afuera, rellenos (nomeolvides, gypsophila, botones) y rosas al centro */
  const arreglo = ({ cx, cy, rad, n = 5, semilla = 1, hojasN = 18, relleno = true }) => {
    const r = azar(semilla);
    let s = '';
    for (let i = 0; i < hojasN; i++) {
      const a = r() * Math.PI * 2;
      s += hoja(cx + Math.cos(a) * rad * 0.28, cy + Math.sin(a) * rad * 0.28, rad * (0.38 + r() * 0.34), (a * 180) / Math.PI + (r() - 0.5) * 30, tono(P.follaje, r() * 0.95));
    }
    if (relleno) {
      for (let i = 0; i < n * 5; i++) {
        const a = r() * Math.PI * 2, d = rad * (0.45 + r() * 0.5);
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, t = r();
        if (t < 0.35) { // nomeolvides
          for (let j = 0; j < 5; j++) { const b = (j / 5) * Math.PI * 2; s += `<circle cx="${r1(x + Math.cos(b) * rad * 0.025)}" cy="${r1(y + Math.sin(b) * rad * 0.025)}" r="${r1(rad * 0.022)}" fill="#7cc4ff"/>`; }
          s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(rad * 0.012)}" fill="#ffd23f"/>`;
        } else if (t < 0.7) s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(rad * (0.012 + r() * 0.014))}" fill="#ffffff"/>`;
        else s += `<path d="${mancha(x, y, rad * 0.045, rad * 0.06, r, 6, 0.3)}" fill="${['#ff8fb0', '#ffb38a', '#ffd23f'][Math.floor(r() * 3)]}" opacity=".9"/>`;
      }
    }
    const rosas = [];
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad * (n > 3 ? 0.42 : 0.2);
      rosas.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d, rad * (0.2 + r() * 0.12), ROSAS[Math.floor(r() * ROSAS.length)]]);
    }
    rosas.sort((a, b) => a[1] - b[1]);
    s += rosas.map(([x, y, k, c]) => rosaGrande(x, y, k, c, r)).join('');
    return `<g filter="url(#acuarela)">${s}</g>`;
  };

  /* Amapolas rojas y naranjas */
  const amapolas = ({ x, y, w, n = 8, alto = 40, semilla = 4 }) => {
    const r = azar(semilla);
    let s = '';
    for (let i = 0; i < n; i++) {
      const xx = x + r() * w, a = alto * (0.6 + r() * 0.5), inc = (r() - 0.5) * 10, k = 3.6 + r() * 2.6;
      const c = r() < 0.65 ? ['#ff4f5e', '#ff7b7b'] : ['#ff8a3d', '#ffb066'];
      s += `<path d="M${r1(xx)} ${y}q${r1(inc * 0.3)} ${r1(-a * 0.5)} ${r1(inc)} ${r1(-a)}" stroke="#7fb85a" stroke-width="1" fill="none"/>`;
      for (let j = 0; j < 4; j++) {
        const b = (j / 4) * Math.PI * 2 + r() * 0.4;
        s += `<path d="${mancha(xx + inc + Math.cos(b) * k * 0.55, y - a + Math.sin(b) * k * 0.45, k * 0.62, k * 0.5, r, 6, 0.3)}" fill="${c[j % 2]}" opacity=".9"/>`;
      }
      s += `<circle cx="${r1(xx + inc)}" cy="${r1(y - a)}" r="${r1(k * 0.22)}" fill="#5b4a3a"/>`;
    }
    return `<g filter="url(#acuarela)">${s}</g>`;
  };

  /* Novios de la mano: él a la izquierda (terno claro), ella a la derecha (vestido y velo) */
  const novios = ({ x, base, alto = 70 }) => {
    const e = alto / 70, X = v => r1(x + v * e), Y = v => r1(base - v * e);
    const piel = '#f5d0b5', terno = '#e4cfa6', ternoSombra = '#cdb487', blanco = '#fffefb', velo = '#ffffff';
    let s = `<path d="${A_SOMBRA(x + 6 * e, base + 1, 30 * e)}" fill="#6fa64f" opacity=".25" filter="url(#lavado)"/>`;
    s += `<g filter="url(#acuarela)">
      <path d="M${X(-17)} ${Y(0)}L${X(-15.5)} ${Y(28)}L${X(-9)} ${Y(28)}L${X(-8)} ${Y(0)}Z" fill="${ternoSombra}"/>
      <path d="M${X(-19.5)} ${Y(26)}L${X(-20)} ${Y(49)}Q${X(-14)} ${Y(53.5)} ${X(-8)} ${Y(49.5)}L${X(-7.5)} ${Y(26)}Z" fill="${terno}"/>
      <path d="M${X(-15)} ${Y(51)}L${X(-12.5)} ${Y(44)}L${X(-10.5)} ${Y(51)}Z" fill="${blanco}"/>
      <path d="M${X(-9)} ${Y(48)}Q${X(-5)} ${Y(41)} ${X(-1)} ${Y(35)}" stroke="${terno}" stroke-width="${r1(3.6 * e)}" stroke-linecap="round" fill="none"/>
      <circle cx="${X(-13.5)}" cy="${Y(58.5)}" r="${r1(5.2 * e)}" fill="${piel}"/>
      <path d="M${X(-18.6)} ${Y(59)}Q${X(-18)} ${Y(65.5)} ${X(-12.5)} ${Y(64.6)}Q${X(-9)} ${Y(64)} ${X(-8.6)} ${Y(61)}Q${X(-12)} ${Y(62.4)} ${X(-15.5)} ${Y(59.5)}Q${X(-16.5)} ${Y(57)} ${X(-18.6)} ${Y(59)}Z" fill="#7a5236"/>
      <circle cx="${X(-11)}" cy="${Y(46.5)}" r="${r1(1.6 * e)}" fill="#ff6f96"/>
      <path d="M${X(2)} ${Y(31)}C${X(-1)} ${Y(16)} ${X(-5)} ${Y(4)} ${X(-7)} ${Y(0)}H${X(34)}C${X(28)} ${Y(7)} ${X(20)} ${Y(20)} ${X(15)} ${Y(31)}Z" fill="${blanco}"/>
      <path d="M${X(10)} ${Y(31)}C${X(14)} ${Y(18)} ${X(22)} ${Y(6)} ${X(34)} ${Y(0)}H${X(16)}C${X(15)} ${Y(10)} ${X(12)} ${Y(22)} ${X(10)} ${Y(31)}Z" fill="#f3e6ef" opacity=".85"/>
      <path d="M${X(5)} ${Y(31)}L${X(4.6)} ${Y(47)}Q${X(8.6)} ${Y(50.5)} ${X(12.6)} ${Y(47)}L${X(13)} ${Y(31)}Z" fill="${blanco}"/>
      <path d="M${X(5)} ${Y(45)}Q${X(2)} ${Y(39)} ${X(-1)} ${Y(35)}" stroke="${piel}" stroke-width="${r1(2.6 * e)}" stroke-linecap="round" fill="none"/>
      <circle cx="${X(-0.6)}" cy="${Y(35)}" r="${r1(2 * e)}" fill="${piel}"/>
      <circle cx="${X(9.4)}" cy="${Y(55.6)}" r="${r1(4.7 * e)}" fill="${piel}"/>
      <path d="M${X(5)} ${Y(56.5)}Q${X(5.6)} ${Y(62)} ${X(10.5)} ${Y(61)}Q${X(14.4)} ${Y(60)} ${X(14)} ${Y(55)}Q${X(11)} ${Y(57.8)} ${X(7.4)} ${Y(57.4)}Z" fill="#a8744b"/>
      <circle cx="${X(14.6)}" cy="${Y(56.4)}" r="${r1(3 * e)}" fill="#a8744b"/>
    </g>`;
    s += `<path d="M${X(14)} ${Y(60)}C${X(24)} ${Y(52)} ${X(30)} ${Y(30)} ${X(42)} ${Y(4)}L${X(30)} ${Y(3)}C${X(26)} ${Y(24)} ${X(20)} ${Y(44)} ${X(14.6)} ${Y(53)}Z" fill="${velo}" opacity=".62" filter="url(#lavado)"/>`;
    // corona de flores y ramo
    s += `<g filter="url(#acuarela)">${[[6.5, 60.2, '#ff8fb0'], [9.4, 61.3, '#ffffff'], [12.4, 60.5, '#ffb38a'], [14.6, 59.2, '#ff8fb0']].map(([a, b, c]) => `<circle cx="${X(a)}" cy="${Y(b)}" r="${r1(1.2 * e)}" fill="${c}"/>`).join('')}</g>`;
    s += arreglo({ cx: x + 4.5 * e, cy: base - 30 * e, rad: 7 * e, n: 3, semilla: 77, hojasN: 7, relleno: false });
    return s;
  };
  const A_SOMBRA = (x, y, ancho) => { const r = azar(3); return mancha(x, y, ancho, ancho * 0.12, r, 10, 0.2); };

  const cielo = ({ w = 600, y = 30, h = 200, colores, semilla = 4 }) => {
    const r = azar(semilla);
    return `<g filter="url(#lavado)">${colores.map(c => `<path d="${mancha(w * (0.12 + r() * 0.76), y + r() * h, w * (0.28 + r() * 0.24), h * 0.32, r, 9, 0.35)}" fill="${c}" opacity="${op(0.28 + r() * 0.16)}"/>`).join('')}</g>`;
  };

  const sol = (x, y, k) =>
    `<g filter="url(#lavado)"><circle cx="${x}" cy="${y}" r="${k}" fill="#ffd66b" opacity=".35"/><circle cx="${x}" cy="${y}" r="${k * 0.62}" fill="#ffe28a" opacity=".6"/><circle cx="${x}" cy="${y}" r="${k * 0.38}" fill="#fff3c4" opacity="1"/></g>`;

  const nube = ({ x, y, w, semilla }) => {
    const r = azar(semilla);
    let s = `<path d="${mancha(x, y + w * 0.07, w * 0.44, w * 0.06, r, 8, 0.2)}" fill="#d6e2ea" opacity=".5"/>`;
    for (let i = 0; i < 7; i++) {
      s += `<path d="${mancha(x + (r() - 0.5) * w * 0.7, y - r() * w * 0.08, w * (0.14 + r() * 0.12), w * (0.08 + r() * 0.06), r, 8, 0.3)}" fill="${i % 2 ? '#ffffff' : '#f1f6f9'}" opacity="${op(0.7 + r() * 0.3)}"/>`;
    }
    return `<g filter="url(#lavado)">${s}</g>`;
  };

  const loma = (d, color, opacidad = 0.6) => `<path d="${d}" fill="${color}" opacity="${opacidad}" filter="url(#lavado)"/>`;

  /* Casa hacienda: muros blancos, tejas claras, portal de arcos y espadaña */
  const hacienda = ({ x, y, w = 90, P }) => {
    const h = w * 0.3, t = w * 0.13;
    let s = `<g filter="url(#acuarela)">
      <path d="M${x} ${y}V${r1(y - h)}H${x + w}V${y}Z" fill="${P.muro}"/>
      <path d="M${r1(x + w * 0.62)} ${y}V${r1(y - h)}H${x + w}V${y}Z" fill="${P.muroSombra}" opacity=".55"/>
      <path d="M${x - 4} ${r1(y - h + 1)}L${r1(x + w * 0.07)} ${r1(y - h - t)}H${r1(x + w * 0.93)}L${x + w + 4} ${r1(y - h + 1)}Z" fill="${P.teja}" opacity=".9"/>
      <path d="M${r1(x + w * 0.6)} ${r1(y - h + 1)}L${r1(x + w * 0.64)} ${r1(y - h - t)}H${r1(x + w * 0.93)}L${x + w + 4} ${r1(y - h + 1)}Z" fill="${P.tejaSombra}" opacity=".6"/>
      <path d="M${r1(x + w * 0.16)} ${r1(y - h - t + 1)}V${r1(y - h - t - w * 0.17)}H${r1(x + w * 0.3)}V${r1(y - h - t + 1)}Z" fill="${P.muro}"/>
      <path d="M${r1(x + w * 0.14)} ${r1(y - h - t - w * 0.17)}Q${r1(x + w * 0.23)} ${r1(y - h - t - w * 0.28)} ${r1(x + w * 0.32)} ${r1(y - h - t - w * 0.17)}Z" fill="${P.muro}"/>
    </g>`;
    const n = 5, aw = w * 0.11, gap = (w * 0.9 - n * aw) / (n - 1);
    let arcos = '';
    for (let i = 0; i < n; i++) {
      const ax = x + w * 0.05 + i * (aw + gap);
      arcos += `<path d="M${r1(ax)} ${y}V${r1(y - h * 0.4)}A${r1(aw / 2)} ${r1(aw / 2)} 0 0 1 ${r1(ax + aw)} ${r1(y - h * 0.4)}V${y}Z" fill="${P.arcos}" opacity=".75"/>`;
    }
    arcos += `<path d="M${r1(x + w * 0.205)} ${r1(y - h - t - w * 0.06)}a${r1(w * 0.018)} ${r1(w * 0.018)} 0 0 1 ${r1(w * 0.036)} 0v${r1(w * 0.045)}h${r1(-w * 0.036)}Z" fill="${P.arcos}"/>`;
    return s + `<g filter="url(#tinta)">${arcos}</g>`;
  };

  /* Cerco rústico de madera */
  const cerco = ({ x0, y0, x1, y1, postes = 6, color }) => {
    let s = '';
    for (let i = 0; i < postes; i++) {
      const t = i / (postes - 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      s += `<path d="M${r1(x)} ${r1(y + 2)}V${r1(y - 25)}" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
    }
    s += `<path d="M${x0} ${y0 - 19}L${x1} ${y1 - 19}M${x0} ${y0 - 9}L${x1} ${y1 - 9}" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
    return `<g filter="url(#tinta)" opacity=".85">${s}</g>`;
  };

  const pradera = ({ y, h = 80, w = 600, colores, semilla = 2, trazos = 240 }) => {
    const r = azar(semilla);
    let s = `<path d="M-20 ${y + 10}C${w * 0.3} ${y - 8} ${w * 0.62} ${y + 12} ${w + 20} ${y}V${y + h + 40}H-20Z" fill="${colores[0]}" opacity=".55"/>`
      + `<path d="M-20 ${r1(y + h * 0.45)}C${w * 0.28} ${r1(y + h * 0.32)} ${w * 0.7} ${r1(y + h * 0.58)} ${w + 20} ${r1(y + h * 0.42)}V${y + h + 40}H-20Z" fill="${colores[1]}" opacity=".42"/>`;
    for (let i = 0; i < Math.round(w / 16); i++) s += `<path d="${mancha(r() * w, y + 12 + r() * h, 14 + r() * 28, 3 + r() * 4, r, 7, 0.4)}" fill="${tono(colores, r())}" opacity=".2"/>`;
    for (let i = 0; i < trazos; i++) {
      const xx = r() * w, yy = y + 6 + r() * h, a = 5 + r() * 8;
      s += `<path d="M${r1(xx)} ${r1(yy)}q${r1((r() - 0.5) * 3)} ${r1(-a * 0.5)} ${r1((r() - 0.5) * 5)} ${r1(-a)}" stroke="${tono(colores, r())}" stroke-width="1" opacity=".45" fill="none"/>`;
    }
    return `<g filter="url(#acuarela)">${s}</g>`;
  };

  /* Arco de boda: madera + enredadera + rosas, más cargado a la izquierda */
  const arcoBoda = ({ cx, base, rad, arranque, P, semilla = 30 }) => {
    const r = azar(semilla);
    const esc = rad / 58;
    let s = `<g filter="url(#tinta)" fill="none" stroke="${P.madera}" stroke-linecap="round">
      <path d="M${cx - rad} ${base}V${arranque}A${rad} ${rad} 0 0 1 ${cx + rad} ${arranque}V${base}" stroke-width="${r1(3.4 * esc)}"/>
      <path d="M${r1(cx - rad + 9 * esc)} ${base}V${arranque}A${r1(rad - 9 * esc)} ${r1(rad - 9 * esc)} 0 0 1 ${r1(cx + rad - 9 * esc)} ${arranque}V${base}" stroke-width="${r1(1.5 * esc)}"/>
      ${[0.25, 0.5, 0.75].map(t => { const y = r1(arranque + (base - arranque) * t); return `<path d="M${cx - rad} ${y}h${r1(9 * esc)}M${r1(cx + rad - 9 * esc)} ${y}h${r1(9 * esc)}" stroke-width="${r1(1.2 * esc)}"/>`; }).join('')}
    </g>`;
    s += follaje({ cx: cx - rad + 4 * esc, cy: base - (base - arranque) * 0.55, rx: 11 * esc, ry: (base - arranque) * 0.55, n: Math.round(90 * esc), colores: P.follaje, semilla: semilla + 1, tam: [2.6 * esc, 5.8 * esc] });
    s += follaje({ cx: cx + rad - 4 * esc, cy: base - (base - arranque) * 0.35, rx: 10 * esc, ry: (base - arranque) * 0.4, n: Math.round(60 * esc), colores: P.follaje, semilla: semilla + 2, tam: [2.6 * esc, 5.5 * esc] });
    // guirnalda sobre la curva
    for (let i = 0; i < 20; i++) {
      const a = Math.PI - (i / 19) * Math.PI;
      const peso = a > Math.PI * 0.45 ? 1 : 0.7;
      s += follaje({ cx: cx + Math.cos(a) * (rad - 4 * esc), cy: arranque - Math.sin(a) * (rad - 4 * esc), rx: 9 * esc * peso, ry: 7 * esc * peso, n: 7, colores: P.follaje, semilla: semilla + 10 + i, tam: [2.4 * esc, 4.6 * esc] });
    }
    // rosas: racimo grande arriba a la izquierda, otro pequeño a la derecha, y caída por el poste
    const racimos = [
      [cx - rad * 0.7, arranque - rad * 0.64, 30, 18, 13],
      [cx - rad * 0.98, arranque + 16 * esc, 13, 26, 7],
      [cx - rad * 1.02, arranque + 52 * esc, 10, 16, 4],
      [cx + rad * 0.6, arranque - rad * 0.76, 19, 12, 7],
      [cx + rad * 0.98, arranque + 4 * esc, 9, 14, 3],
      [cx - rad, base - 10 * esc, 15, 10, 5],
      [cx + rad, base - 8 * esc, 13, 9, 4]
    ];
    racimos.forEach(([x, y, rx, ry, n], i) => { s += arreglo({ cx: x, cy: y, rad: Math.max(rx, ry) * esc * 1.05, n: Math.max(2, Math.round(n * 0.6)), semilla: semilla + 40 + i * 7, hojasN: 12 }); });
    return s + lavandas({ x: cx - rad - 14 * esc, y: base + 2, w: 12 * esc, n: 5, alto: 26 * esc, semilla: semilla + 90 }) + lavandas({ x: cx + rad + 3 * esc, y: base + 2, w: 12 * esc, n: 5, alto: 24 * esc, semilla: semilla + 91 });
  };

  /* ---------------- Paleta del campo de día ---------------- */
  const P = {
    cielo: ['#9fd6f5', '#c6e8fa', '#ffe4c2', '#b2def7', '#8fcdf2', '#fff0d9', '#a9daf6'],
    lomas: ['#c3e69c', '#a2d672', '#8bc85e'],
    follaje: ['#bfe38e', '#96cf66', '#74b84e', '#5ea042', '#4f8e3a'],
    molle: ['#c9e796', '#a6d470', '#86bf56', '#6ea947', '#5c973d'],
    pasto: ['#b8e186', '#98cf68', '#7fbd55'],
    silvestres: ['#ffffff', '#ffd23f', '#b48dff', '#ff6f96', '#62c1ff', '#ff9f43', '#ffffff', '#ff8fb0'],
    rosas: ['#ffc6d4', '#ff7fa4', '#fff3f6', '#ffbe85', '#ff5fa0'],
    madera: '#d6ad78', tronco: '#a77d58', camino: '#f8e9c9', suelo: '#7fb25c',
    muro: '#fffaf1', muroSombra: '#eadcc6', teja: '#f4a37e', tejaSombra: '#e3896a', arcos: '#d4bc9c'
  };

  /* ---------------- Escenas ---------------- */

  /* Portada: 600×440 en capas para animarlas por separado */
  const campo = {
    cielo: () => lienzo(600, 440, cielo({ w: 600, y: 70, h: 190, colores: P.cielo, semilla: 6 }) + sol(505, 150, 46)),
    nubes: () => lienzo(600, 440, nube({ x: 140, y: 108, w: 150, semilla: 1 }) + nube({ x: 330, y: 78, w: 110, semilla: 2 }) + nube({ x: 560, y: 168, w: 96, semilla: 3 })),
    fondo: () => {
      let s = loma('M-20 258C110 228 240 236 330 248C420 260 500 232 620 238V340H-20Z', P.lomas[0], 0.72);
      const r = azar(14);
      for (let x = -10; x < 330; x += 16 + r() * 18) s += follaje({ cx: x, cy: 236 + Math.sin(x / 60) * 4, rx: 9 + r() * 8, ry: 7 + r() * 6, n: 12, colores: P.follaje.slice(0, 3), semilla: 100 + x, tam: [2.6, 5], opac: 0.45 });
      s += hacienda({ x: 378, y: 252, w: 92, P });
      s += follaje({ cx: 364, cy: 240, rx: 12, ry: 14, n: 22, colores: P.follaje, semilla: 21, tam: [2.6, 5] });
      s += follaje({ cx: 484, cy: 238, rx: 14, ry: 16, n: 26, colores: P.follaje, semilla: 22, tam: [2.6, 5] });
      return lienzo(600, 440, s);
    },
    medio: () => {
      let s = loma('M-20 296C130 274 250 284 350 292C450 300 530 280 620 286V380H-20Z', P.lomas[1], 0.62);
      s += cerco({ x0: 14, y0: 318, x1: 196, y1: 306, postes: 7, color: P.madera });
      s += molle({ x: 538, y: 340, alto: 172, ancho: 128, colores: P.molle, color: P.tronco, semilla: 62, suelo: P.suelo });
      s += pradera({ y: 326, h: 114, w: 600, colores: P.pasto, semilla: 20 });
      s += arbol({ x: 82, y: 356, alto: 238, ancho: 196, colores: P.follaje, color: P.tronco, semilla: 61, suelo: P.suelo });
      const r = azar(44);
      let petalos = '';
      for (let i = 0; i < 26; i++) {
        const t = r(), y = 388 + t * 54, ancho = 8 + t * 56;
        petalos += `<path d="${mancha(300 + (r() - 0.5) * 2 * ancho, y, 1.4 + t * 1.6, 1 + t, r, 5, 0.4)}" fill="${r() < 0.6 ? '#f0b6ba' : '#fffaf1'}" opacity=".9"/>`;
      }
      s += `<path d="M294 386C288 404 268 424 248 446H354C334 424 314 404 308 386Z" fill="${P.camino}" opacity=".8" filter="url(#acuarela)"/><g filter="url(#acuarela)">${petalos}</g>`;
      return lienzo(600, 440, s);
    },
    arco: () => lienzo(600, 440, arcoBoda({ cx: 300, base: 392, rad: 58, arranque: 268, P }) + novios({ x: 296, base: 392, alto: 72 })),
    frente: () => lienzo(600, 440,
      flores({ x: -10, y: 446, w: 250, h: 62, colores: P.silvestres, hojas: P.pasto, n: 150, semilla: 71, tam: [1.8, 4], tallos: true }) +
      flores({ x: 362, y: 446, w: 250, h: 62, colores: P.silvestres, hojas: P.pasto, n: 150, semilla: 72, tam: [1.8, 4], tallos: true }) +
      lavandas({ x: 150, y: 446, w: 60, n: 9, alto: 34, semilla: 8 }) + lavandas({ x: 400, y: 446, w: 60, n: 8, alto: 30, semilla: 9 }) +
      amapolas({ x: 10, y: 446, w: 200, n: 10, alto: 44, semilla: 5 }) + amapolas({ x: 400, y: 446, w: 190, n: 9, alto: 40, semilla: 6 }) +
      arreglo({ cx: 40, cy: 420, rad: 46, n: 4, semilla: 81, hojasN: 14 }) + arreglo({ cx: 566, cy: 424, rad: 42, n: 3, semilla: 82, hojasN: 12 }))
  };

  /* Panorama del cierre: 1200×340 */
  const panorama = () => {
    let s = cielo({ w: 1200, y: 40, h: 150, colores: P.cielo.concat(P.cielo), semilla: 31 }) + sol(980, 86, 54);
    s += nube({ x: 250, y: 82, w: 170, semilla: 5 }) + nube({ x: 700, y: 60, w: 130, semilla: 6 });
    s += loma('M-20 200C200 168 420 178 600 190C780 202 980 170 1220 178V300H-20Z', P.lomas[0], 0.72);
    const r = azar(15);
    for (let x = 0; x < 1200; x += 18 + r() * 24) if (x < 500 || x > 700) s += follaje({ cx: x, cy: 182 + Math.sin(x / 90) * 6, rx: 9 + r() * 9, ry: 7 + r() * 6, n: 12, colores: P.follaje.slice(0, 3), semilla: 300 + x, tam: [2.6, 5], opac: 0.45 });
    s += hacienda({ x: 548, y: 196, w: 112, P });
    s += loma('M-20 240C240 220 480 230 640 236C820 242 1000 222 1220 228V340H-20Z', P.lomas[1], 0.6);
    s += cerco({ x0: 720, y0: 262, x1: 940, y1: 254, postes: 8, color: P.madera });
    s += pradera({ y: 262, h: 80, w: 1200, colores: P.pasto, semilla: 33, trazos: 380 });
    s += molle({ x: 170, y: 300, alto: 190, ancho: 150, colores: P.molle, color: P.tronco, semilla: 71, suelo: P.suelo });
    s += arbol({ x: 1060, y: 296, alto: 210, ancho: 170, colores: P.follaje, color: P.tronco, semilla: 72, suelo: P.suelo });
    s += flores({ x: 0, y: 344, w: 1200, h: 54, colores: P.silvestres, hojas: P.pasto, n: 360, semilla: 74, tam: [1.8, 4], tallos: true });
    return lienzo(1200, 340, s);
  };

  /* Viñetas para las secciones: 240×190 */
  const halo = (cx, cy, rx, ry, c, semilla) => { const r = azar(semilla); return `<path d="${mancha(cx, cy, rx, ry, r, 11, 0.2)}" fill="${c}" opacity=".35" filter="url(#lavado)"/>`; };
  const vinetas = {
    ceremonia: () => lienzo(240, 190,
      halo(120, 104, 92, 70, '#dbe9f0', 3) +
      pradera({ y: 160, h: 30, w: 240, colores: P.pasto, semilla: 5, trazos: 60 }) +
      arcoBoda({ cx: 120, base: 176, rad: 42, arranque: 104, P, semilla: 50 }) + novios({ x: 117, base: 176, alto: 52 }) +
      flores({ x: 6, y: 190, w: 70, h: 22, colores: P.silvestres, hojas: P.pasto, n: 34, semilla: 6, tam: [1.6, 3.2], tallos: true }) +
      flores({ x: 166, y: 190, w: 70, h: 22, colores: P.silvestres, hojas: P.pasto, n: 34, semilla: 7, tam: [1.6, 3.2], tallos: true })),
    recepcion: () => {
      let s = halo(120, 104, 94, 70, '#f3e6d2', 4);
      s += pradera({ y: 156, h: 34, w: 240, colores: P.pasto, semilla: 8, trazos: 60 });
      s += molle({ x: 152, y: 162, alto: 140, ancho: 132, colores: P.molle, color: P.tronco, semilla: 9, suelo: P.suelo });
      // mesa larga con mantel
      s += `<g filter="url(#acuarela)"><path d="M40 146H178L184 164H34Z" fill="#fffdf8" opacity=".95"/><path d="M34 164H184V170H34Z" fill="#efe7da" opacity=".9"/></g>`;
      s += `<g filter="url(#tinta)" stroke="#b9a78c" stroke-width="1.2" fill="none"><path d="M44 170V182M174 170V182M40 146H178"/></g>`;
      s += ramillete({ cx: 70, cy: 142, rx: 9, ry: 5, n: 3, P, semilla: 11, hojasN: 10 }) + ramillete({ cx: 110, cy: 141, rx: 10, ry: 5, n: 3, P, semilla: 12, hojasN: 10 }) + ramillete({ cx: 150, cy: 142, rx: 9, ry: 5, n: 3, P, semilla: 13, hojasN: 10 });
      return lienzo(240, 190, s);
    },
    regalo: () => {
      let s = halo(120, 98, 88, 66, '#f6e3df', 5);
      s += `<g filter="url(#acuarela)" transform="rotate(-6 120 104)"><path d="M58 64H182V148H58Z" fill="#f7efe1"/><path d="M58 148L120 102L182 148Z" fill="#efe3cd" opacity=".9"/><path d="M58 64L120 112L182 64Z" fill="#f1e6d2"/></g>`;
      s += `<g filter="url(#tinta)" transform="rotate(-6 120 104)" stroke="#c4b293" stroke-width=".9" fill="none"><path d="M58 64H182V148H58Z M58 64L120 112L182 64"/></g>`;
      s += ramillete({ cx: 120, cy: 110, rx: 16, ry: 12, n: 5, P, semilla: 14, hojasN: 22 });
      return lienzo(240, 190, s);
    }
  };

  /* Ramo atado con cinta, para el mantel (260×340) */
  const ramo = semilla => {
    const r = azar(semilla);
    let tallos = '';
    for (let i = 0; i < 16; i++) {
      const x = 118 + r() * 24, tope = 120 + (r() - 0.5) * 60;
      tallos += `<path d="M${r1(x)} 330Q${r1(x + (r() - 0.5) * 10)} 250 ${r1(126 + (x - 130) * 5 + (r() - 0.5) * 30)} ${r1(tope)}" stroke="${tono(P.pasto, r())}" stroke-width="1.6" fill="none"/>`;
    }
    let s = `<g filter="url(#acuarela)">${tallos}</g>`;
    s += follaje({ cx: 130, cy: 128, rx: 92, ry: 70, n: 120, colores: P.follaje, semilla: semilla + 2, tam: [4, 9], opac: 0.55 });
    s += lavandas({ x: 70, y: 150, w: 120, n: 9, alto: 70, semilla: semilla + 3 });
    s += ramillete({ cx: 128, cy: 118, rx: 70, ry: 52, n: 14, P, semilla: semilla + 4, hojasN: 30 });
    s += flores({ x: 60, y: 170, w: 140, h: 110, colores: ['#fffaf1', '#f4d77f', '#fffaf1'], hojas: P.follaje, n: 40, semilla: semilla + 5, tam: [2, 3.6] });
    // cinta
    s += `<g filter="url(#acuarela)"><path d="M112 246C100 236 84 236 82 246C84 258 102 256 114 252Z" fill="#f0bcb8" opacity=".9"/><path d="M146 246C158 236 174 236 176 246C174 258 156 256 144 252Z" fill="#eaaaa6" opacity=".9"/><path d="M112 244H146V256H112Z" fill="#f3c8c3"/><path d="M118 255C112 276 104 292 96 304L104 306C114 292 122 276 126 258Z M140 255C146 276 154 292 164 302L156 306C146 292 138 276 134 258Z" fill="#efb9b4" opacity=".85"/></g>`;
    return lienzo(260, 340, s, 'xMidYMid meet');
  };

  /* Esquina de rosas: arreglo en la esquina superior izquierda con ramas hacia adentro (300×300) */
  const esquina = (semilla, diagonal = true) => {
    const r = azar(semilla);
    let s = '';
    [[92, 92, 290, 36], [92, 92, 36, 290], [92, 92, 250, 220]].slice(0, diagonal ? 3 : 2).forEach(([x0, y0, x1, y1], i) => {
      const cx = (x0 + x1) / 2 + (i === 1 ? -18 : 18), cy = (y0 + y1) / 2 + (i === 1 ? 18 : -18);
      s += `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" stroke="${P.follaje[3]}" stroke-width="2" fill="none"/>`;
      const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
      for (let t = 0.22, k = 0; t < 1; t += 0.11, k++) {
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
        s += hoja(x, y, 30 * (1.1 - t * 0.55), ang + (k % 2 ? -42 : 42), tono(P.follaje, r()));
      }
    });
    s = `<g filter="url(#acuarela)">${s}</g>`;
    if (diagonal) s += lavandas({ x: 150, y: 150, w: 40, n: 5, alto: 60, semilla: semilla + 2, color: '#b48dff' });
    s += arreglo({ cx: 96, cy: 96, rad: 100, n: 6, semilla, hojasN: 22 });
    return lienzo(300, 300, s, 'xMidYMid meet');
  };

  /* Ramita horizontal para separar secciones (260×60) */
  const ramita = semilla => {
    const r = azar(semilla);
    let s = `<path d="M10 34Q130 14 250 34" stroke="${P.follaje[3]}" stroke-width="1.2" fill="none" opacity=".7"/>`;
    for (let i = 0; i < 16; i++) {
      const t = i / 15, x = 14 + t * 232, y = 34 - Math.sin(t * Math.PI) * 14 + (r() - 0.5) * 4, ang = (i % 2 ? -1 : 1) * (28 + r() * 26);
      s += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(8 + r() * 3)}" ry="${r1(3 + r() * 1.4)}" transform="rotate(${Math.round(ang)} ${r1(x)} ${r1(y)})" fill="${tono(P.follaje, r())}" opacity=".62"/>`;
    }
    let p = '';
    [[130, 22, 9], [110, 26, 6], [150, 26, 6]].forEach(([x, y, k], i) => { p += rosaGrande(x, y, k, ROSAS[i % ROSAS.length], r); });
    return lienzo(260, 60, `<g filter="url(#acuarela)">${s}${p}</g>`, 'xMidYMid meet');
  };

  /* Corona de hojas para la cuenta regresiva (200×200) */
  const corona = semilla => {
    const r = azar(semilla);
    let s = '';
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * Math.PI * 2 + r() * 0.08;
      if (a > Math.PI * 1.4 && a < Math.PI * 1.6) continue; // hueco arriba
      const rad = (i % 2 ? 70 : 79) + (r() - 0.5) * 6, x = 100 + Math.cos(a) * rad, y = 100 + Math.sin(a) * rad;
      const ang = (a * 180) / Math.PI + 90 + (i % 2 ? 32 : -32);
      s += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(8 + r() * 4)}" ry="${r1(3 + r() * 1.5)}" transform="rotate(${Math.round(ang)} ${r1(x)} ${r1(y)})" fill="${tono(P.follaje, r())}" opacity=".6"/>`;
    }
    let p = '';
    [[0.15, 6], [0.62, 5], [0.92, 4.5], [0.38, 4]].forEach(([t, k]) => {
      const a = t * Math.PI * 2, x = 100 + Math.cos(a) * 76, y = 100 + Math.sin(a) * 76;
      p += rosaGrande(x, y, k * 1.6, ROSAS[Math.floor(r() * ROSAS.length)], r);
    });
    return lienzo(200, 200, `<path d="M100 26A74 74 0 1 1 99.9 26" stroke="${P.follaje[3]}" stroke-width="1" fill="none" opacity=".5" filter="url(#tinta)"/><g filter="url(#acuarela)">${s}${p}</g>`, 'xMidYMid meet');
  };

  /* Muestra de color de la paleta de vestimenta (120×120) */
  const muestra = (color, semilla) => {
    const r = azar(semilla);
    return lienzo(120, 120, `<g filter="url(#acuarela)"><path d="${mancha(60, 60, 46, 42, r, 10, 0.22)}" fill="${color}" opacity=".95"/><path d="${mancha(54, 66, 30, 26, r, 9, 0.3)}" fill="${color}" opacity=".55"/></g>`, 'xMidYMid meet');
  };

  /* Medallón suave para íconos del itinerario (80×80) */
  const medallon = (color, semilla) => {
    const r = azar(semilla);
    return lienzo(80, 80, `<path d="${mancha(40, 40, 32, 30, r, 10, 0.18)}" fill="${color}" opacity=".6" filter="url(#acuarela)"/>`, 'xMidYMid meet');
  };

  /* Forro interior del sobre: florecitas sobre rosa muy claro (400×300) */
  const forro = () => {
    const r = azar(77);
    let s = '';
    for (let y = 14; y < 300; y += 30) {
      for (let x = (y / 30) % 2 ? 18 : 3; x < 400; x += 32) {
        const xx = x + (r() - 0.5) * 8, yy = y + (r() - 0.5) * 8;
        s += `<ellipse cx="${r1(xx + 5)}" cy="${r1(yy + 4)}" rx="4" ry="1.6" transform="rotate(${Math.round(r() * 180)} ${r1(xx + 5)} ${r1(yy + 4)})" fill="${tono(P.follaje, r())}" opacity=".6"/>`;
        s += `<path d="${mancha(xx, yy, 3 + r() * 1.6, 3, r, 6, 0.4)}" fill="${['#ff8fb0', '#ffd23f', '#b48dff', '#62c1ff', '#ff9f43'][Math.floor(r() * 5)]}" opacity=".85"/>`;
      }
    }
    return lienzo(400, 300, `<rect width="400" height="300" fill="#fffaf6"/><g filter="url(#acuarela)">${s}</g>`, 'xMidYMid slice');
  };

  /* Ramita que va detrás del lacre: eucalipto, lavanda y gypsophila (200×160) */
  const ramitaLacre = () => {
    const r = azar(5);
    const tallos = [[22, 150, 152, 26], [34, 154, 182, 56], [14, 140, 112, 12]];
    let s = tallos.map(([x0, y0, x1, y1]) => `<path d="M${x0} ${y0}Q${(x0 + x1) / 2 - 8} ${(y0 + y1) / 2 + 10} ${x1} ${y1}" stroke="#9cb282" stroke-width="2.2" fill="none"/>`).join('');
    const punto = ([x0, y0, x1, y1], t) => [x0 + (x1 - x0) * t - 8 * Math.sin(t * Math.PI), y0 + (y1 - y0) * t + 10 * Math.sin(t * Math.PI)];
    for (let i = 0; i < 14; i++) { // eucalipto
      const [x, y] = punto(tallos[0], 0.08 + i * 0.066), lado = i % 2 ? 1 : -1;
      s += `<path d="${mancha(x + lado * 9, y + lado * 5, 9, 7.5, r, 8, 0.15)}" fill="${['#bfd0ae', '#a9bf98', '#ccd9bf'][i % 3]}" opacity=".92"/>`;
    }
    for (let i = 0; i < 18; i++) { // lavanda
      const [x, y] = punto(tallos[1], 0.42 + i * 0.032);
      s += `<path d="${mancha(x + (i % 2 ? 2.6 : -2.6), y, 2.8, 4, r, 5, 0.35)}" fill="${i % 3 ? '#c9b8e5' : '#b9a5dc'}" opacity=".92"/>`;
    }
    for (let i = 0; i < 40; i++) { // gypsophila
      const [x, y] = punto(tallos[2], 0.5 + r() * 0.5);
      s += `<circle cx="${r1(x + (r() - 0.5) * 22)}" cy="${r1(y + (r() - 0.5) * 18)}" r="${r1(1.6 + r() * 1.4)}" fill="#fffdf7" opacity=".95"/>`;
    }
    return lienzo(200, 160, `<g filter="url(#acuarela)">${s}</g>`, 'xMidYMid meet');
  };

  return { url, azar, mancha, esquina, campo, panorama, vinetas, ramo, ramita, ramitaLacre, corona, muestra, medallon, forro };
})();
