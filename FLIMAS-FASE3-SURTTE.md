# Fase 3 — Pedidos de punta a punta (propuesta para Surtte, NO aplicada)

Requiere las Fases 1 y 2. Surtte es producción: nada de esto está escrito en `surtte/main/backend`.

## Qué es "pedido" aquí
En Surtte hay dos cosas distintas, y esta fase solo toca una:
- **Compras del revendedor a su proveedor** (`POST/GET /reseller/app/purchases`, pestaña Comprar): **esto es lo que se conecta con Flystock.**
- Pedidos que los clientes del propio revendedor hacen en su catálogo (`/reseller/app/orders`): siguen siendo solo de Surtte, no cambian.

## Lado Flystock (hecho, sin desplegar)
- `GET /internal/resellers/orders?phone=&ids=a,b&since=<ISO>` (llave `X-Internal-Key`): estado, número, guía, total y fechas de los pedidos hechos en los catálogos de afiliado de ese teléfono (máx. 200). Solo lectura; un teléfono nunca ve pedidos de catálogos que no son suyos.
- **Aviso de cambio de estado:** cuando el dueño cambia el estado o la guía de un pedido de un catálogo de afiliado, Flystock hace `POST {SURTTE_API_URL}/reseller/internal/flystock-order-status` con la llave `SURTTE_INTERNAL_KEY` y `{ orderId, orderNumber, catalogId, status, trackingNumber, updatedAt }`. Si esas variables no están definidas no hace nada, y si Surtte falla no afecta al panel (sin reintentos; la app se pone al día con el endpoint de arriba).
- En el panel `/ordenes` el pedido ya aparece como "Vendido por <afiliado>" (el catálogo del afiliado identifica al revendedor). Sin cambios.
- Pruebas: 6 unitarias en verde.

## 1. Migración (aditiva, idempotente)
`catalog_orders` de Surtte exige `provider_id` entero con proveedor de Surtte, así que las compras a Flystock van en una tabla aparte.

```sql
CREATE TABLE IF NOT EXISTS reseller_external_orders (
    id                SERIAL PRIMARY KEY,
    reseller_id       INT  NOT NULL REFERENCES resellers(id) ON DELETE CASCADE,
    source            VARCHAR(20) NOT NULL DEFAULT 'flystock',
    catalog_id        UUID NOT NULL,                 -- catálogo del afiliado en Flystock
    external_order_id UUID NOT NULL,                 -- id del pedido en Flystock
    order_number      INT,
    client_order_id   VARCHAR(64) NOT NULL UNIQUE,   -- idempotencia (mismo hash que las compras actuales)
    group_id          VARCHAR(64),
    status            VARCHAR(20) NOT NULL DEFAULT 'pending',
    tracking_number   VARCHAR(100),
    total_amount      NUMERIC(12,2) NOT NULL DEFAULT 0,
    items             JSONB NOT NULL DEFAULT '[]',   -- copia de lo comprado, para mostrar sin consultar a Flystock
    notes             TEXT,
    created_at        TIMESTAMP NOT NULL DEFAULT now(),
    updated_at        TIMESTAMP NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_reseller_ext_orders_external ON reseller_external_orders (source, external_order_id);
CREATE INDEX IF NOT EXISTS idx_reseller_ext_orders_reseller ON reseller_external_orders (reseller_id, created_at DESC);
```
Marcha atrás: `DROP TABLE reseller_external_orders;` (pierde solo la copia local; los pedidos siguen en Flystock).

## 2. Cambios de código en Surtte
- **Variables:** `FLYSTOCK_INTERNAL_KEY` (Fase 1; también valida el aviso entrante de Flystock) y, en Flystock, `SURTTE_API_URL` + `SURTTE_INTERNAL_KEY` (el mismo secreto).
- **`createPurchase`:** por cada `catalogId` del carrito, si está en `reseller_external_catalogs` del revendedor → ruta externa: pedir los precios base con `resellerPreviews` (Fase 2), reenviar el pedido con el puente (`createOrder`, que ya manda `idempotency-key`; Flystock recalcula los precios con sus datos), y guardar la fila en `reseller_external_orders`. El resto del flujo no cambia. Respuesta con la misma forma `{ orderId, providerOrderNumber, total, status }`.
- **`listPurchases`:** une las compras de Surtte con las de la tabla nueva, ordenadas por fecha, con la forma que lee la app (`id`, `orderNumber`, `status`, `totalAmount`, `items`, `catalogId`, `createdAt`). Al abrir la lista, refrescar el estado de las no terminadas con `GET /internal/resellers/orders?ids=` (limitado a una vez por minuto por revendedor).
- **Receptor del aviso:** `POST /reseller/internal/flystock-order-status`, sin Firebase, solo con `X-Internal-Key` (comparación en tiempo constante). Actualiza `status`/`tracking_number` por `external_order_id`; ignora pedidos desconocidos; idempotente.
- **Aviso al revendedor:** al cambiar el estado, push con el servicio existente (módulo `catalog-notifications`/`push_service`): "Tu pedido #N está <estado>".
- **Estados:** mapa `pending → pendiente`, `confirmed → confirmado`, `processing → en preparación`, `shipped → enviado`, `delivered → entregado`, `canceled → anulado`; hay que comprobarlo contra el `OrderStatus` de la app (`reseller_order.dart`) antes de implementar y ajustar los textos.
- Pruebas con respuestas simuladas del puente, sin llamar a producción.

## 3. Alcance honesto
- El revendedor compra a un proveedor de Flystock, ve el pedido en "Mis compras" y se entera cuando el dueño lo confirma, lo envía o lo cancela.
- **No puede cancelar** desde la app una compra a Flystock (solo el proveedor cambia el estado); Surtte tampoco lo permite hoy para sus propias compras.
- El precio que paga es el precio base de Flystock; el margen del revendedor solo afecta lo que cobra a su cliente.
- No requiere publicar versión nueva de la app si el mapa de estados coincide.

## 4. Orden de despliegue
Flystock (código; variables `SURTTE_API_URL` y `SURTTE_INTERNAL_KEY` al final, cuando Surtte ya tenga el receptor) → SQL de Surtte con tu aprobación y snapshot de RDS → Surtte → definir las variables en Flystock → probar: comprar a un afiliado, cambiar el estado en `/ordenes` de Flystock y ver el cambio y el aviso en la app.
