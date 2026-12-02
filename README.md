# Invitación digital · Marco & Fabiana

Boda el **sábado 7 de diciembre de 2030**. Estilo campo de día: cielo claro, prado salvia, arco de flores y tonos rosa palo. Es una web estática (HTML, CSS y JS), sin dependencias ni instalación.

## Qué hay aquí

```
index.html                 la invitación
css/estilos.css            colores, letras y diseño
js/config.js               TODOS los datos de la boda (edita solo este)
js/main.js                 lógica: sobre, cuenta regresiva, confirmación, calendario
assets/favicon.svg         ícono de la pestaña
assets/og-imagen.png       imagen que sale al compartir el link por WhatsApp
assets/fotos/              aquí van sus fotos (opcional)
invitados.csv              lista de invitados y pases
scripts/generar-links.mjs  arma un link personalizado por invitado
```

## Qué trae la invitación

- Sobre con sello "M&F" que se abre al entrar
- Portada con los nombres, la fecha y un prado con arco de flores
- Cuenta regresiva y botones para agregar al calendario (Google, Apple, Outlook)
- Ceremonia y recepción con botón de ubicación
- Itinerario del día, código de vestimenta con paleta de colores, regalos
- Confirmación de asistencia que arma el mensaje y lo abre en WhatsApp
- Galería de fotos y música de fondo (aparecen solo si las configuras)

## Verla en tu compu

Abre `index.html` con doble clic. Si algo no carga, levanta un servidor local:

```
python3 -m http.server 8000
```

y entra a http://localhost:8000

## Cambiar los datos

Todo está en `js/config.js`: lugar, horas, itinerario, vestimenta, WhatsApp para confirmar, fotos y música. Cuando tengas los datos reales, pon `notaEjemplo: false` para quitar la franja de "vista previa".

Si cambias nombres o fecha, cambia también el `<title>` y las etiquetas `og:` en `index.html`: es lo que se ve al compartir el link.

## Links personalizados por invitado

```
https://tu-sitio.com/?invitado=Familia%20Pérez&pases=4
```

Muestra "Con cariño para Familia Pérez · 4 pases", pone el nombre en el sobre, llena el formulario y limita cuántas personas pueden confirmar.

Para generarlos todos de una: llena `invitados.csv` (sin comas dentro del nombre) y corre

```
node scripts/generar-links.mjs https://tu-sitio.com
```

Te deja `links.csv` con un link por invitado, listo para mandar.

## Confirmaciones

El invitado llena nombre, si va y cuántos son; la página arma el mensaje y lo abre en WhatsApp. Pon tu número en `rsvp.whatsapp` con código de país (ej. `51987654321`). Si lo dejas vacío, WhatsApp le pide al invitado elegir a quién enviarlo.

## Publicarla gratis

- **GitHub Pages**: sube el repo, luego Settings → Pages → Branch `main`, carpeta `/ (root)`. Queda en `https://TU_USUARIO.github.io/boda-marco-fabiana/`
- **Netlify Drop**: arrastra la carpeta a https://app.netlify.com/drop

Después de publicar, cambia en `index.html` las rutas de `og:image` y `og:url` por la URL completa (ej. `https://TU_USUARIO.github.io/boda-marco-fabiana/assets/og-imagen.png`) para que WhatsApp muestre la imagen.

## Subir este repo a GitHub

Crea un repo vacío en GitHub (sin README) y luego:

```
git remote add origin https://github.com/TU_USUARIO/boda-marco-fabiana.git
git push -u origin main
```

## Pendientes

- [ ] Lugar y dirección reales de ceremonia y recepción
- [ ] Horarios definitivos e itinerario
- [ ] Número de WhatsApp para confirmaciones
- [ ] Fecha límite para confirmar
- [ ] Padres y padrinos (opcional)
- [ ] Fotos en `assets/fotos/` y música en `assets/musica.mp3` (opcional)
- [ ] Datos para regalos (opcional)
- [ ] `notaEjemplo: false`
- [ ] URL completa en `og:image` y `og:url` después de publicar
