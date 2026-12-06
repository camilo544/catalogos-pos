# Pasos de despliegue (catálogos independiente)

Orden obligatorio: **base de datos → backend → frontend**. El frontend nuevo tolera un backend viejo (oculta el contador y usa `status` para ocultar productos), pero el enlace compartible de productos solo funciona con el backend nuevo.

## 1. Copia de seguridad
```bash
pg_dump "$DATABASE_URL" -Fc -f respaldo-antes-2048.dump
```

## 2. Migraciones (flystock-backend/migrations)
No encontré un ejecutor automático para los `.sql`: se aplican a mano. Ambos archivos son idempotentes (`IF NOT EXISTS`), se pueden correr dos veces sin problema.
```bash
cd flystock-backend
psql "$DATABASE_URL" -f migrations/2048_catalog_views.sql
psql "$DATABASE_URL" -f migrations/2049_products_show_in_catalog.sql
psql "$DATABASE_URL" -f migrations/2050_sales_network_parents.sql
psql "$DATABASE_URL" -f migrations/2051_user_sessions.sql
```
- `2048`: `catalogs.view_count` y la tabla `catalog_visitors` (un visitante por catálogo y día).
- `2049`: `products.show_in_catalog` (por defecto `true`; los productos actuales siguen visibles).
- `2050`: `catalogs.is_sales_network_parent`: varios catálogos base de Red de ventas. Marca como base el que cada tienda ya tiene hoy.

- `2051`: tabla `user_sessions` (sesiones de dueños: dispositivo y ubicación aproximada, sin IP). Sin ella el backend sigue funcionando: la comprobación de sesión se salta.

Comprobar:
```sql
SELECT column_name FROM information_schema.columns WHERE table_name = 'catalogs' AND column_name = 'view_count';
SELECT column_name FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'show_in_catalog';
SELECT to_regclass('catalog_visitors');
```

## 3. Backend (el servidor (AWS EC2 + Docker))
1. Variable de entorno: `CATALOG_FRONTEND_URL=https://cat.flystock.com.co`
2. Archivos míos que van en el commit (hay otros cambios sin commitear en el repo que no son de este trabajo: `subscriptions.service.ts` y `users.service.ts`; revísalos antes de hacer `git add .`):
   - `src/modules/share/share.controller.ts`, `share.service.ts`
   - `src/modules/public-catalog/public-catalog.controller.ts`, `public-catalog.service.ts`
   - `src/common/entities/product.entity.ts`, `catalog.entity.ts`
   - `src/modules/products/dto/create-product.dto.ts`
   - `src/modules/catalog-orders/*` (filtro `catalogId`, `POST /catalog-orders` manual, `PUT /catalog-orders/:id/items`, edición de datos del cliente; sin migraciones)
   - `src/modules/catalogs/sales-network/*` (varios catálogos base, endpoints públicos `/public/sales-network/:token/...`), `catalogs.module.ts`, `catalog.entity.ts` y `migrations/2050_sales_network_parents.sql`
   - Sesiones: `src/modules/sessions/*`, `app.module.ts`, `auth/guards/hybrid-auth.guard.ts`, `config/firebase.service.ts`, `config/cors.config.ts` (header `X-Session-Id`), `users/users.service.ts` (revocar al cambiar contraseña), `migrations/2051_user_sessions.sql`
   - Dependencia nueva `geoip-lite` (`package.json` y `package-lock.json`; el repo también tiene `pnpm-lock.yaml`: regenerarlo si el servidor (AWS EC2 + Docker) usa pnpm)
   - `migrations/2048_catalog_views.sql`, `migrations/2049_products_show_in_catalog.sql`
3. **No publiques el backend con los endpoints públicos `/public/sales-network/*` sin reCAPTCHA** (pendiente): el limitador global se salta con el encabezado `Origin`, así que no frena la búsqueda masiva de teléfonos.
4. Desplegar y probar:
```bash
curl -s -o /dev/null -w "%{http_code}\n" -X POST https://api.flystock.com.co/api/public/catalog/c/NO_EXISTE/view -H "Content-Type: application/json" -d '{"visitorId":"prueba-12345678"}'   # 204
curl -s -X POST https://api.flystock.com.co/api/share/catalog-product -H "Content-Type: application/json" -d '{}'                                               # 400 "shortId y productId son requeridos"
```

## 4. Frontend (Vercel, catalogos-pos)
1. Variables: `NEXT_PUBLIC_API_URL=https://api.flystock.com.co/api` (ya está en `.env.local`; también en Vercel).
2. El dominio `cat.flystock.com.co` debe apuntar a **este** proyecto de Vercel.
3. Desplegar y probar:
```bash
curl -s -o /dev/null -w "%{http_code}\n" https://cat.flystock.com.co/share/NO_EXISTE                 # 404 JSON del backend
curl -s -A "WhatsApp/2.23" https://cat.flystock.com.co/share/<ID_REAL> | grep og:title             # etiquetas de vista previa
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" https://cat.flystock.com.co/share/<ID_REAL>   # 302 al catálogo
```
`<ID_REAL>`: el que aparece al final del enlace de cualquier tarjeta en Catálogos.

## 5. Prueba manual final
- Abrir un catálogo público desde otro navegador: el contador de ese catálogo sube 1; recargar no lo sube.
- Ocultar un producto con "Mostrar en mis catálogos": desaparece del catálogo público y sigue activo en el POS.
- Compartir un producto con el botón nuevo y pegar el enlace en WhatsApp: muestra foto y nombre.

- Iniciar sesión en dos navegadores → en Configuración → Cuenta (catálogos) o menú → Seguridad (POS) aparecen ambos; cerrar uno: el otro es expulsado en su siguiente petición (≤ 30 s por la caché).
- Cambiar la contraseña desde el POS: las demás sesiones desaparecen.
- POS: también hay que desplegar `flystock-frontend` (menú Seguridad).

## Notificaciones y PWA
- El backend ya traía el módulo `push-subscriptions` (web-push) y las claves `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT`: **deben estar también en el servidor (AWS EC2 + Docker)**. La tabla `push_subscriptions` sale de `src/migrations/create-push-subscriptions.sql` (idempotente); verifica que exista: `SELECT to_regclass('push_subscriptions');`
- Cambio mío: `catalog-orders.service.ts` / `.module.ts` envían "Nuevo pedido" a todos los dispositivos suscritos de la tienda cuando un cliente hace un pedido en el catálogo público (los pedidos manuales del panel no avisan).
- Frontend: `/manifest.webmanifest`, `/sw.js`, `/offline.html` e íconos salen solos con el deploy. Se necesita HTTPS (Vercel lo da).
- Prueba: en Configuración → Notificaciones y app, "Activar notificaciones"; hacer un pedido desde un catálogo público en otro navegador → llega el aviso y al tocarlo abre `/ordenes`. En iPhone solo funciona con la app instalada (Compartir → Agregar a inicio).

## Flimas (Fase 1, lado Flystock)
- Nuevo endpoint interno `GET /internal/resellers/catalogs?phone=` (`internal-api/reseller-links.*`). Requiere `RESELLER_INTERNAL_KEY` en el `.env` del servidor (llave propia, distinta de `INTERNAL_API_KEY`; el endpoint responde 401 si falta). Sin migraciones. Los cambios de Surtte están en `FLIMAS-FASE1-SURTTE.md`, sin aplicar.

- Fase 2: `GET /internal/resellers/catalogs/:id/products` y `POST .../previews` (precio base para el revendedor, solo con llave interna). `public-catalog.service.ts` suma `getAffiliateProducts` y el preview público trae `categoryId`. Sin migraciones. Propuesta de Surtte en `FLIMAS-FASE2-SURTTE.md`.

- Fase 3: `GET /internal/resellers/orders` y aviso a Surtte al cambiar estado/guía de pedidos de afiliados (`catalog-orders/reseller-order-notifier.ts`). Variables opcionales en el servidor (AWS EC2 + Docker): `SURTTE_API_URL` (ej. `https://api.minymol.com`) y `SURTTE_INTERNAL_KEY`; sin ellas no se envía nada. Sin migraciones. Propuesta de Surtte en `FLIMAS-FASE3-SURTTE.md`.

## Marcha atrás
Las migraciones solo agregan columnas/tabla. Para revertir: `ALTER TABLE products DROP COLUMN show_in_catalog; ALTER TABLE catalogs DROP COLUMN view_count; DROP TABLE catalog_visitors;` (pierde el conteo acumulado).
