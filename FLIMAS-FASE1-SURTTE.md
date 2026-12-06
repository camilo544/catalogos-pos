# Fase 1 — Cambios propuestos en Surtte (NO aplicados)

Surtte es producción. Nada de esto está escrito en `surtte/main/backend`: es para que lo revises. Los cambios del lado de Flystock sí están hechos (ver `FLIMAS.md` §6).

## Lado Flystock (hecho, sin desplegar)
`GET /api/internal/resellers/catalogs?phone=<E.164>` en `flystock-backend` (`src/modules/internal-api/reseller-links.*`), protegido con `X-Internal-Key` (llave propia `RESELLER_INTERNAL_KEY`, distinta de `INTERNAL_API_KEY`). Devuelve `{ success, data: [{ catalogId, shortId, name, bannerUrl, provider: { bodegaId, name, logoUrl } }] }` de los catálogos afiliados activos de tiendas con Red de ventas habilitada, comparando el número con y sin indicativo 57. Prueba unitaria de la normalización: verde.

## 1. Migración (aditiva, idempotente; no toca tablas existentes)
Se evita alterar `reseller_shared_catalogs` (tiene llaves foráneas a `private_catalogs` y `proveedores`): los catálogos de Flystock van en una tabla aparte.

```sql
CREATE TABLE IF NOT EXISTS reseller_external_catalogs (
    id            SERIAL PRIMARY KEY,
    reseller_id   INT  NOT NULL REFERENCES resellers(id) ON DELETE CASCADE,
    source        VARCHAR(20)  NOT NULL DEFAULT 'flystock',
    catalog_id    UUID         NOT NULL,          -- id del catálogo en Flystock
    short_id      VARCHAR(32)  NOT NULL,
    name          VARCHAR(255) NOT NULL,
    banner_url    TEXT,
    provider_ref  UUID         NOT NULL,          -- bodegaId en Flystock
    provider_name VARCHAR(255) NOT NULL,
    provider_logo_url TEXT,
    linked_at     TIMESTAMP NOT NULL DEFAULT now(),
    updated_at    TIMESTAMP NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_reseller_external_catalogs
    ON reseller_external_catalogs (reseller_id, source, catalog_id);
CREATE INDEX IF NOT EXISTS idx_reseller_external_catalogs_reseller
    ON reseller_external_catalogs (reseller_id);
```
Marcha atrás: `DROP TABLE reseller_external_catalogs;` (solo borra vínculos; se regeneran al sincronizar).

## 2. Cambios de código en Surtte
- **Variables:** `FLYSTOCK_API_URL` (ya existe) y `FLYSTOCK_INTERNAL_KEY` (= `RESELLER_INTERNAL_KEY` de Flystock).
- **`flystock-bridge.service.ts`:** método `getResellerCatalogs(phoneE164)` → `GET /internal/resellers/catalogs?phone=` con header `X-Internal-Key`; si no hay URL/llave o falla, devuelve `[]` (no rompe la sincronización de Surtte).
- **Entidad `ResellerExternalCatalog`** (módulo `reseller`) con las columnas de arriba.
- **`ResellerService.syncSharedCatalogs`:** después del bucle actual, `getResellerCatalogs(reseller.telefonoE164)` y upsert por `(reseller_id, source, catalog_id)` actualizando nombre/banner; borrar los vínculos externos que Flystock ya no devuelve (si el dueño eliminó al afiliado, pierde el acceso).
- **`getSharedCatalogs`:** además de los de Surtte, leer los externos y serializarlos con la misma forma que consume la app:
  - `catalogId` = uuid de Flystock; `id` = id del vínculo externo; `catalog = { id, publicName: name, bannerUrl, enlace: short_id, priceField: 'none' }`.
  - `provider = { id: <entero estable derivado de provider_ref>, nombreEmpresa, logoUrl, ... }`. La app exige un `providerId` entero para agrupar; se usa un entero negativo derivado del uuid (primeros 7 hex como número, negado) para no chocar con ids de Surtte. *shortcut: dos tiendas podrían colisionar con probabilidad ínfima; si importa, tabla `external_providers` con serial.*
  - El filtro `providerId` y `search` también se aplican a los externos.

## 3. Alcance honesto de la Fase 1
- Tras iniciar sesión, el revendedor **ve** en la lista los catálogos de Flystock donde es afiliado, agrupados por tienda.
- **Abrir el detalle** de uno de ellos (`/catalog/by-catalog/:id/products`) todavía no funciona para catálogos de Flystock: ese endpoint solo conoce los de Surtte. El puente actual resuelve por código corto y por `previews`. Eso entra en la **Fase 2**, junto con el precio base.
- No requiere publicar versión nueva de la app.

## 4. Orden de despliegue
1. Flystock: desplegar el endpoint interno y definir `RESELLER_INTERNAL_KEY` en el servidor.
2. Surtte: ejecutar el SQL (tras tu aprobación y con snapshot de RDS), definir `FLYSTOCK_INTERNAL_KEY`, desplegar.
3. Probar con un número dado de alta como afiliado en Flystock: `POST /reseller/sync-shared-catalogs` debe devolverlo.

## 5. Prueba manual del endpoint de Flystock
```bash
curl -s "https://api.flystock.com.co/api/internal/resellers/catalogs?phone=%2B573001234567" -H "X-Internal-Key: $RESELLER_INTERNAL_KEY"
# sin llave → 401; teléfono inválido → 400
```
