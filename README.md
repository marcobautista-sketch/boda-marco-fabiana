# Invitación digital · Marco & Fabiana

Boda el **sábado 7 de diciembre de 2030**. Campo de día, romántico y en tonos claros.

La experiencia: el invitado ve un sobre lacrado sobre un mantel de picnic, toca el sello, el lacre se parte, la solapa se abre en 3D, sale la tarjeta pintada en acuarela y caen pétalos. La tarjeta queda de portada (con mariposas, nubes que pasan y flores que se mecen) y debajo está la hoja con todos los detalles.

Web estática: HTML, CSS y JavaScript sin dependencias. No hay que instalar nada ni compilar.

## Qué trae

- Sobre con forro de florecitas, lacre rosa con iniciales y una ramita de eucalipto y lavanda
- Tarjeta con borde de papel hecho a mano, caligrafía (Pinyon Script) y versalitas (Cormorant Garamond)
- Ilustración en acuarela hecha en SVG: casa hacienda, molle, cerco, arco de rosas y prado. Nítida en cualquier pantalla y sin fotos pesadas
- Mariposas, nubes, flores que se mecen y parallax con el mouse
- Cuenta regresiva en coronas de hojas
- Ceremonia y recepción con viñetas, botones de Google Maps, Waze y agendar (Google, Apple, Outlook)
- Itinerario con línea que se dibuja al bajar, código de vestimenta con paleta en acuarela, regalos
- Confirmación: nombre, si viene, cuántos (con límite por invitado), comida especial y mensaje. Se guarda en Google Sheets o se envía por WhatsApp
- Link personalizado por invitado: su nombre en el sobre y lugares reservados
- Galería y música opcionales
- Respeta "reducir movimiento" del celular

## Estructura

```
index.html                 la invitación
css/estilos.css            diseño, colores y animaciones
js/config.js               TODOS los datos de la boda (edita solo este)
js/acuarela.js             ilustraciones en acuarela (SVG)
js/main.js                 sobre, animaciones, secciones, confirmación
assets/                    favicon, imagen para WhatsApp, fotos/
docs/RSVP-GOOGLE-SHEETS.md cómo guardar confirmaciones en una hoja de Google
invitados.csv              lista de invitados y pases
scripts/generar-links.mjs  un link personalizado por invitado
```

## Verla en tu compu

Doble clic en `index.html`. O con un servidor local:

```
python3 -m http.server 8000
```

y entra a http://localhost:8000

Atajos útiles:
- `?abierta` entra con el sobre ya abierto
- `?invitado=Familia%20Pérez&pases=3` prueba un link personalizado
- `?vista=og` vista para sacar la imagen de WhatsApp (captura de 1200×630)

## Cambiar los datos

Todo está en `js/config.js`. Lo que dejes vacío no se muestra. Cuando lugar y horas sean los reales, pon `notaEjemplo: false`.

Si cambias nombres o fecha, cambia también el `<title>` y las etiquetas `og:` de `index.html`.

Los colores están al inicio de `css/estilos.css` y la paleta de la ilustración al final de `js/acuarela.js` (constante `P`).

## Links personalizados

Llena `invitados.csv` (sin comas dentro del nombre) y corre:

```
node scripts/generar-links.mjs https://tu-sitio.com
```

Te deja `links.csv` con un link por invitado.

## Confirmaciones

- **Google Sheets** (recomendado): sigue `docs/RSVP-GOOGLE-SHEETS.md` y pega la URL en `rsvp.googleSheets`.
- **WhatsApp**: pon tu número en `rsvp.whatsapp` (ej. `51987654321`). Si no hay hoja configurada, la invitación arma el mensaje y lo abre en WhatsApp.

## Publicarla gratis

- **GitHub Pages**: sube el repo → Settings → Pages → Branch `main`, carpeta `/ (root)`.
- **Netlify Drop**: arrastra la carpeta a https://app.netlify.com/drop
- **Vercel**: importa el repo, sin configuración.

Después de publicar, cambia `og:image` y `og:url` en `index.html` por la URL completa para que WhatsApp muestre la imagen. WhatsApp guarda la vista previa la primera vez que alguien comparte el link: publica la versión final antes de mandarla.

## Subir a GitHub

```
git remote add origin https://github.com/TU_USUARIO/boda-marco-fabiana.git
git push -u origin main
```

## Antes de compartir

- [ ] Lugar, dirección y horarios reales; `notaEjemplo: false`
- [ ] Botones de Maps y Waze abren el lugar correcto
- [ ] Confirmación de prueba llega a la hoja o a tu WhatsApp
- [ ] Probada en un iPhone y en un Android
- [ ] URL completa en `og:image` y `og:url`
- [ ] Padres, fotos, música y datos de regalo (opcionales)
