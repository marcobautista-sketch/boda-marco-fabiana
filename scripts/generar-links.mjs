// Arma un link personalizado por cada invitado de invitados.csv
// Uso:  node scripts/generar-links.mjs https://tu-sitio.com
// Resultado: links.csv (nombre, pases, link) y la lista en pantalla.
import { readFileSync, writeFileSync } from 'node:fs';

const base = (process.argv[2] || 'https://tu-sitio.com').replace(/\/+$/, '') + '/';
const filas = readFileSync(new URL('../invitados.csv', import.meta.url), 'utf8')
  .trim().split(/\r?\n/).slice(1);

const salida = ['nombre,pases,link'];
for (const fila of filas) {
  const [nombre, pases = '1'] = fila.split(',').map(s => s.trim());
  if (!nombre) continue;
  const url = new URL(base);
  url.searchParams.set('invitado', nombre);
  url.searchParams.set('pases', pases);
  salida.push(`"${nombre.replace(/"/g, '""')}",${pases},${url}`);
  console.log(`${nombre.padEnd(28)} ${url}`);
}

writeFileSync(new URL('../links.csv', import.meta.url), salida.join('\n') + '\n');
console.log(`\nListo: ${salida.length - 1} links en links.csv`);
