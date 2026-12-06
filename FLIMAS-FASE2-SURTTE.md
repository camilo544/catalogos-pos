# Fase 2 — Precio base y margen sobre catálogos de Flystock (propuesta para Surtte, NO aplicada)

Requiere la Fase 1 (`FLIMAS-FASE1-SURTTE.md`). Surtte es producción: nada de esto está escrito en `surtte/main/backend`.

## Lado Flystock (hecho, sin desplegar)
Tres endpoints internos nuevos en `flystock-backend` (`internal-api/reseller-links.*`, protegidos con `X-Internal-Key`). Todos reciben el teléfono ya verificado del revendedor y responden 404 si ese teléfono no es afiliado del catálogo (no hay forma de leer un catálogo ajeno):
- `GET /internal/resellers/catalogs/:catalogId/products?phone=&search=&categoryId=` → `{ data: { catalog, bodega, categories, products[] } }`. Cada producto trae el preview completo (variantes, combinaciones, imágenes, stock) más `categoryId` y **`providerPrice`**, el precio base según el nivel del catálogo base (precio normal, 2 o 3), sin ofertas al consumidor. Cada combinación trae su `providerPrice`.
- `POST /internal/resellers/catalogs/:catalogId/previews` con `{ phone, ids[] }` (máx. 100) → mismos productos, solo los pedidos que pertenezcan al catálogo.
- `GET .../catalogs?phone=` (Fase 1).
Además, el preview público ahora incluye `categoryId` (campo extra inocuo). El catálogo público del afiliado sigue ocultando precios.
Pruebas: 5 unitarias en verde (normalización de teléfono y regla de acceso).

## 1. Migración (aditiva, idempotente)
Las reglas actuales tienen llaves foráneas a `private_catalogs`; se crea una tabla única para catálogos externos.

```sql
CREATE TABLE IF NOT EXISTS reseller_external_price_rules (
    id          SERIAL PRIMARY KEY,
    reseller_id INT  NOT NULL REFERENCES resellers(id) ON DELETE CASCADE,
    source      VARCHAR(20) NOT NULL DEFAULT 'flystock',
    catalog_id  UUID NOT NULL,
    scope       VARCHAR(12) NOT NULL CHECK (scope IN ('catalog','category','product')),
    scope_id    UUID,                        -- NULL para 'catalog'; categoría o producto de Flystock
    mode        VARCHAR(10) NOT NULL CHECK (mode IN ('percent','fixed')),
    value       INT NOT NULL,
    updated_at  TIMESTAMP NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_reseller_ext_price_rules
    ON reseller_external_price_rules (reseller_id, source, catalog_id, scope, COALESCE(scope_id, '00000000-0000-0000-0000-000000000000'));

ALTER TABLE reseller_external_catalogs ADD COLUMN IF NOT EXISTS reseller_banner_url TEXT;
```
Marcha atrás: `DROP TABLE reseller_external_price_rules; ALTER TABLE reseller_external_catalogs DROP COLUMN reseller_banner_url;` (pierde los márgenes que haya puesto el revendedor sobre catálogos de Flystock).

## 2. Cambios de código en Surtte
Regla general: si `catalogId` está en `reseller_external_catalogs` del revendedor, se atiende por la ruta externa; si no, todo sigue exactamente igual que hoy.
- **`FlystockBridgeService`:** `resellerProducts(phone, catalogId, filters)` y `resellerPreviews(phone, catalogId, ids)` llamando a los endpoints de arriba (con la llave interna; el teléfono es `reseller.telefonoE164`).
- **`ResellerPriceRulesService`** (rama externa, reutilizando `applyPriceRule` y `validatePriceRule` sin cambios):
  - `getCatalogProducts`: lee `products` de Flystock, aplica precedencia producto > categoría > catálogo con las reglas de la tabla nueva y devuelve el mismo formato: `precioProveedor: { "1": providerPrice }`, `precioAjustado: { "1": precio con margen }`, `reglaOrigen: 'product'|'subcategory'|'catalog'|null` (la categoría de Flystock hace el papel de subcategoría). Paginación igual (en memoria).
  - `getProviderPreviews`: devuelve los previews de Flystock con el precio base.
  - `getSubcategories`: `categories` de Flystock con `productCount` calculado de la lista y su regla.
  - `getRulesSummary`, `upsert*`/`delete*` de catálogo, subcategoría y producto: leen/escriben la tabla nueva; el producto/categoría se valida contra la respuesta de Flystock.
  - Catálogo sin precios (`priceField none`): no aplica; los de Flystock siempre son "ajustables" porque el revendedor ve el precio base (decisión tomada).
- **`getCatalogPage`** (ids + datos): usar `getCatalog(shortId)` del puente (ya existe).
- **Banner propio** (`setResellerBanner`/`removeResellerBanner`): guardar la URL en `reseller_banner_url` reutilizando la subida a S3 existente.
- **`/catalog/by-catalog/:id/products`** (detalle público por id): ruta externa que usa los productos de Flystock con el precio del revendedor ya calculado.
- Pruebas con respuestas simuladas del puente (sin llamar a producción), igual que `reseller-price-rules.service.spec.ts`.

## 3. Alcance honesto
- Con esto el revendedor abre el catálogo de Flystock, ve el precio base, pone márgenes (por catálogo, categoría o producto) y ve el precio al cliente. **Los pedidos hacia Flystock todavía se atienden con el puente actual** (precio del propio Flystock): el vínculo y el estado del pedido son la Fase 3.
- Los precios por cantidad de Surtte no existen en Flystock: es un solo precio, representado como `{ "1": precio }`.
- No requiere publicar versión nueva de la app (la forma de las respuestas se mantiene).

## 4. Orden de despliegue
Flystock (código) → SQL de Surtte con tu aprobación y snapshot de RDS → Surtte → probar: afiliado en Flystock, iniciar sesión en la app, abrir el catálogo, poner 20 % a un producto y comprobar el precio al cliente.
