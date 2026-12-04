# Capturas y presentación de Hemiciclo

La galería española documenta siete funciones de la v34.0.0.0 con capturas reales y un titular para cada pantalla. El [manifiesto de prensa](../../press/capturas-es.json) indica el orden, los textos y las huellas SHA-256 de los PNG de Google Play.

## Composición

- `docs/media/screenshots/` contiene siete originales de 786 × 1702 px, capturados en Chromium con una ventana de 393 × 851 px a escala 2. El perfil de demostración y su progreso son locales.
- `docs/media/screenshots/02-combate-wide.png` registra la vista horizontal del combate a 1688 × 780 px. Los cuatro WebP de `docs/media/install/` sirven a la instalación de la PWA.
- `promo.html` y `slides.js` definen el encuadre y los titulares. Cada pieza muestra la captura completa con su relación de aspecto original y un fondo editorial derivado de la cámara del juego.
- `press/google-play/es-ES/` contiene siete PNG RGB de 24 bits y 1080 × 1920 px. La exportación comprueba los titulares, los márgenes y la separación entre el texto y la captura.
- `docs/media/promos/` reúne las siete miniaturas JPEG. La galería usa también `readme-banner.jpg` como portada y `capturas-resumen.jpg` como vista de conjunto.
- `press/hemiciclo-capturas-es.zip` reúne los siete PNG, los titulares en orden de lectura y su manifiesto.

Las cuentas, el inventario, el resultado parcial del combate y la clasificación que se muestran son datos de demostración. La captura de Mercado muestra la venta local a la máquina.

## Regenerar

Requiere Node, Playwright, Chromium en `/usr/bin/chromium`, ImageMagick y Python 3. Ejecuta los comandos desde la raíz del repositorio con un servidor local del juego. `HEMICYCLE_MARKETING_BASE` acepta su URL base, incluida la barra final. El valor predeterminado es `http://127.0.0.1:8055/Hemicycle/`.

```sh
node _dev/marketing/capture-game.cjs
node _dev/marketing/package-install.cjs
node _dev/marketing/render-promos.cjs
python3 _dev/marketing/package-promos.py
node _dev/marketing/check-readme.cjs
```

El navegador usa un almacenamiento aislado y bloquea los servicios remotos. El script de captura prepara las escenas en memoria y registra su procedencia en `captures.json`. El exportador registra la geometría y los títulos en `exports.json`. El empaquetador valida dimensiones, color, tamaño y descompresión del ZIP.
