# Hi! Cusco Honey 2.2
Abre index.html para revisar la tienda. En alojamiento estático las opiniones se guardan en el navegador y se pueden remitir por WhatsApp. No son públicas. Para incorporar las recibidas a la web estática hace falta editarla.
## Reseñas compartidas
Con Node.js 24 y almacenamiento persistente, ejecuta desde la carpeta del proyecto `node server.mjs` y abre http://127.0.0.1:3000. Para producción utiliza HTTPS mediante tu proveedor y configura HOST, PORT y REVIEWS_DB (ruta privada y persistente fuera de la carpeta pública). No subas la base de datos a GitHub. El servidor solo expone los recursos de la tienda y la API. No hay panel público de administración.
En otra terminal de la misma carpeta y con la misma base de datos:
- `node server.mjs pending` muestra reseñas pendientes.
- `node server.mjs approve 1` publica el ID 1. Sustituye 1 por el ID elegido.
- `node server.mjs remove 1` elimina ese registro.
Actualiza la página para ver los cambios. Publica solo las reseñas autorizadas.
## Campaña
Activa hasta que se cambie manualmente. Cada grupo de tres frascos de kilo descuenta S/ 5. Cada kilo incluye 50 g gratis. Precios y lógica en app.js. Actualiza también los textos de index.html y las imágenes al cambiar de temporada. En extras.js, profiles contiene los enlaces de redes. Los campos vacíos no se muestran.
