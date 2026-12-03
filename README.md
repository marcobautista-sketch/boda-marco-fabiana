# Invitación digital · Marco & Fabiana

**En línea:** https://boda-marco-fabiana.vercel.app (Vercel publica solo cada cambio que se sube a `main`).

Boda el **sábado 7 de diciembre de 2030**. Campo de día, romántico, moderno y lleno de color.

La experiencia: el invitado ve un sobre rosa lacrado sobre un mantel de picnic, toca el sello, el lacre se parte, la solapa se abre en 3D, sale la tarjeta y caen pétalos y corazones. Los nombres se escriben solos, florecen rosas en las esquinas y la tarjeta queda de portada: los novios bajo el arco de rosas, mariposas en pareja, pájaros, destellos, nubes y flores que se mecen. Debajo, bandas de color con todos los detalles.

Web estática: HTML, CSS y JavaScript sin dependencias. No hay que instalar nada ni compilar.

## Qué trae

- Sobre rosa con forro de flores, lacre con iniciales y corazón, y una ramita de eucalipto y lavanda
- Tarjeta con borde de papel hecho a mano; letras Great Vibes (nombres), Playfair Display (títulos) y Jost (texto)
- Ilustración en acuarela hecha en SVG: novios bajo el arco de rosas, casa hacienda, molle, cerco, amapolas y prado. Nítida en cualquier pantalla y sin fotos pesadas
- Rosas que florecen en las esquinas, pétalos que caen, mariposas en pareja, pájaros, destellos y parallax con el mouse
- Tocar la tarjeta suelta corazones; al confirmar, también
- Toques de animación estilo collage: los novios como muñecos de papel que saludan, globos de diálogo, letras de colores recortadas, garabatos y banderines de papel estampado que se mueven cuadro a cuadro
- Carta de los novios firmada, cuenta regresiva con corazón que late, sección opcional "Nuestra historia"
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

Todo está en `js/config.js`. Por ahora solo están definidos los nombres y la fecha: hora, lugares, itinerario, vestimenta, regalos y fecha límite salen como "Por definir" hasta que los llenes. Sin hora, el botón de calendario guarda el día completo.

Si cambias nombres o fecha, cambia también el `<title>` y las etiquetas `og:` de `index.html`.

Los colores están al inicio de `css/estilos.css`; la paleta de la ilustración en la constante `P` de `js/acuarela.js` y los tonos de las rosas en `ROSAS`.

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

- [ ] Hora, lugares (con links de Maps/Waze), itinerario, vestimenta, regalos y fecha límite
- [ ] Botones de Maps y Waze abren el lugar correcto
- [ ] Confirmación de prueba llega a la hoja o a tu WhatsApp
- [ ] Probada en un iPhone y en un Android
- [ ] Padres, "Nuestra historia", fotos, música y datos de regalo (opcionales)
