# Guardar las confirmaciones en Google Sheets

Así cada respuesta queda en una hoja de cálculo tuya, con fecha, nombre, si viene, cuántos son, comida especial y mensaje. Es gratis y toma unos 10 minutos.

Si no lo configuras, la invitación igual funciona: arma el mensaje y el invitado lo envía por WhatsApp.

## 1. Crea la hoja

1. Entra a https://sheets.new con tu cuenta de Google.
2. Ponle de nombre algo como `Confirmaciones boda`.

## 2. Pega el script

1. En la hoja: **Extensiones → Apps Script**.
2. Borra lo que aparece y pega esto:

```js
// Recibe las confirmaciones de la invitación y las guarda en la pestaña "Confirmaciones"
function doPost(e) {
  try {
    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const hoja = libro.getSheetByName('Confirmaciones') || libro.insertSheet('Confirmaciones');
    if (hoja.getLastRow() === 0) {
      hoja.appendRow(['Fecha', 'Nombre', '¿Viene?', 'Personas', 'Comida especial', 'Mensaje', 'Link del invitado', 'Pases']);
      hoja.setFrozenRows(1);
    }
    const d = JSON.parse(e.postData.contents);
    // Evita que un texto empiece con = + - @ y se lea como fórmula
    const limpio = v => {
      const s = String(v == null ? '' : v).slice(0, 500);
      return /^[=+\-@]/.test(s) ? "'" + s : s;
    };
    hoja.appendRow([
      new Date(),
      limpio(d.nombre),
      d.asiste ? 'Sí' : 'No',
      Number(d.personas) || 0,
      limpio(d.restricciones),
      limpio(d.mensaje),
      limpio(d.invitado),
      Number(d.pases) || ''
    ]);
    return respuesta({ ok: true });
  } catch (err) {
    return respuesta({ ok: false, error: String(err) });
  }
}

function respuesta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
```

3. Guarda (ícono del disquete).

## 3. Publícalo como aplicación web

1. Arriba a la derecha: **Implementar → Nueva implementación**.
2. En el engranaje elige **Aplicación web**.
3. *Ejecutar como*: **Yo**. *Quién tiene acceso*: **Cualquier usuario**.
4. **Implementar** y acepta los permisos (Google te avisará que la app no está verificada: es tu propio script, dale a *Configuración avanzada → Ir a…*).
5. Copia la **URL de la aplicación web** (termina en `/exec`).

## 4. Conéctalo a la invitación

En `js/config.js`:

```js
rsvp: {
  ...
  googleSheets: "https://script.google.com/macros/s/XXXXXXXX/exec",
}
```

## 5. Prueba

Abre la invitación publicada, confirma con un nombre de prueba y revisa que aparezca la fila en la hoja. Luego bórrala.

Notas:
- Si cambias el script, tienes que volver a **Implementar → Gestionar implementaciones → Editar → Nueva versión**; la URL sigue siendo la misma.
- La invitación nunca muestra "enviado" si Google no responde bien: en ese caso ofrece enviarlo por WhatsApp.
