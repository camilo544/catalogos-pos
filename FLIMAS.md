# Flimas (app de revendedores) — estado actual y plan para aceptar Surtte + Flystock

Solo análisis: no se modificó ningún repositorio. Fuentes leídas: `ios-catalogos` (Flutter + `.kiro/specs` + `CLAUDE.md`), `surtte/main/backend` (módulos `reseller`, `flystock-bridge`, `private-catalogs`, `catalog-orders`) y `flystock-backend` (`public-catalog`).

## 1. Qué tiene hoy la app

- Flutter 1.2.10+19, Android funcionando contra el backend real de Surtte (`api.minymol.com`, Firebase `surtte-4bf22`). iOS no se compila en este equipo.
- Login del revendedor: teléfono + código por WhatsApp → backend emite Firebase custom token (endurecido: hash, 5 intentos, bloqueo 15 min, App Check).
- Catálogos compartidos: se vinculan solos por teléfono (`POST /reseller/sync-shared-catalogs` busca `private_catalogs.telefono`); agrupados por proveedor; detalle con búsqueda, categorías, caché sin conexión.
- Más allá de lo que dice `tasks.md` (que está desactualizado: Fases 2+ aparecen sin marcar y el código ya las tiene en parte): reglas de precio propias del revendedor (por catálogo, subcategoría y producto), banner propio, biblioteca de catálogos guardados sincronizada, modo visitante sin cuenta (QR, código, carrito, pedido por WhatsApp), estados de acceso por proveedor (aprobado/pendiente/bloqueado), pedidos con notas, chat, push, borrado de cuenta.

## 2. Lo que Surtte ya hace por Flystock (`flystock-bridge`)

Con `FLYSTOCK_API_URL` definida, el backend de Surtte actúa como puente hacia el POS de Flystock:
- Lista los catálogos públicos de Flystock junto a los de Surtte (`/public/catalog/public-list`).
- Si un código corto no es de Surtte, lo busca en Flystock (`product-ids` + `previews`) y lo traduce a la forma que entiende la app.
- Reenvía pedidos a `POST /public/catalog-orders` de Flystock (con `idempotency-key`) y Flystock recalcula precios.
- Avisos de productos nuevos de catálogos públicos de Flystock.

O sea: **un revendedor ya puede abrir y pedir un catálogo de Flystock por código/QR/lista pública.**

## 3. Brechas para que Flystock sea ciudadano de primera clase

1. **Vínculo por teléfono solo con Surtte.** Los afiliados de Flystock (catálogos `isReseller` con `whatsappNumber`, lo que creamos en Red de ventas) nunca aparecen en "mis catálogos".
2. **Tablas atadas por llave foránea a `private_catalogs`** (`reseller_shared_catalogs`, reglas de precio, banner, biblioteca guardada, acceso). Un id de catálogo de Flystock no cabe ahí; la biblioteca además resuelve el código con una función que solo conoce Surtte.
3. **Precio del proveedor oculto.** En Flystock el catálogo del afiliado no muestra precios; la app necesita el precio base para aplicarle el margen del revendedor.
4. **Acceso aprobado/pendiente/bloqueado:** Flystock no tiene esa figura (ser afiliado = acceso).
5. **Traductor limitado** (`flystock-mapper`): cantidades expandidas a 1..100, variantes solo color/talla, sin niveles de precio 2/3 ni stock por variante fino.
6. **Pedidos:** el pedido llega al panel `/ordenes` de Flystock, pero el cambio de estado no vuelve a la app y la lista de pedidos del revendedor no lo reconoce como suyo.
7. **Notificaciones:** nada de Flystock → app salvo productos nuevos; los avisos push de Flystock hoy solo van al dueño.

## 4. Opciones de arquitectura

| Opción | Qué es | Veredicto |
|---|---|---|
| A | La app sigue hablando solo con Surtte; Surtte consulta a Flystock server-to-server | **Recomendada**: ya existe, un solo login y un solo Firebase |
| B | La app habla con dos backends | Doble sesión, doble App Check, el doble de código en la app |
| C | Mover todo a Flystock | Migración enorme sobre producción; no ahora |

## 5. Decisiones tomadas

1. **Surtte es la única API de la app** (opción A). Flystock solo se consulta de servidor a servidor.
2. **Quién crea afiliados:** solo el dueño de la tienda en Flystock (Red de ventas). No hay auto-registro: crear al afiliado *es* la aprobación. Si el dueño lo elimina, el revendedor pierde el acceso. No se necesita el estado "pendiente"; "bloqueado" = eliminado.
3. **Precio base visible para el revendedor** con cuenta verificada: se usa para que ponga su margen de ganancia. El público y los clientes finales siguen sin verlo.
4. Alcance realista: en Flystock los afiliados hoy los usa poca gente; por eso todo es aditivo y no cambia lo que ya funciona.

## 6. Fases (opción A)

Cada fase es independiente, se puede desplegar sola y no rompe a quien no use el puente. Marcas: `[FS]` backend Flystock, `[SU]` backend Surtte (producción: SQL a revisar contigo antes de ejecutar), `[FL]` app Flutter.

### Fase 1 — Que los catálogos de Flystock aparezcan en "mis catálogos"
- `[FS]` Endpoint interno `GET /internal/resellers/catalogs?phone=<E.164>`, protegido con `X-Internal-Key` (módulo `internal-api` existente). Devuelve los catálogos afiliados (`isReseller`, con ese WhatsApp, activos) con: id, shortId, nombre público, banner, tienda dueña, logo. Compara números normalizados (solo dígitos, con y sin indicativo 57).
- `[SU]` `sync-shared-catalogs` llama también al puente de Flystock y guarda lo recibido con `source = 'flystock'`.
- `[SU]` Migración aditiva e idempotente: columna `source` (default `'surtte'`) en `reseller_shared_catalogs` y quitar la llave foránea a `private_catalogs` en esa tabla.
- `[SU]` `GET /reseller/me/shared-catalogs` devuelve ambas fuentes, ya agrupadas por proveedor.
- `[FL]` Sin cambios o mínimos (la lista ya agrupa por proveedor); mostrar la etiqueta de la tienda.
- Listo cuando: un número dado de alta como afiliado en Flystock ve ese catálogo en la app tras iniciar sesión.

> **Estado Fase 1:** lado Flystock hecho (endpoint interno + prueba, sin desplegar). Lado Surtte escrito como propuesta en `FLIMAS-FASE1-SURTTE.md`, pendiente de tu aprobación.

### Fase 2 — Precio base y margen del revendedor sobre catálogos de Flystock
- `[FS]` Endpoint interno de productos con precio base de un catálogo afiliado (previews con precio real, nivel de precio que corresponda), solo con la llave interna.
- `[SU]` Migración aditiva: quitar la llave foránea a `private_catalogs` en `reseller_catalog_price_rules`, `reseller_subcategory_price_rule`, `reseller_product_price_rule` y banner propio (el id del catálogo pasa a ser un uuid libre + `source`).
- `[SU]` `GET /reseller/app/catalogs/:id/products|previews|subcategories` enruta a Flystock cuando el catálogo es de esa fuente; el cálculo del margen (`price-rule-calculator`) no cambia.
- `[SU]` Acceso: un catálogo de Flystock en la lista del revendedor es "aprobado"; si deja de aparecer en la sincronización, se desvincula.
- `[FL]` Sin cambios de diseño: reglas de precio y banner funcionan igual.
- Listo cuando: el revendedor pone un margen del 20 % a un producto de Flystock y el precio al cliente final se calcula bien sin mostrar el base.

> **Estado Fase 2:** lado Flystock hecho (endpoints internos con precio base + pruebas, sin desplegar). Lado Surtte como propuesta en `FLIMAS-FASE2-SURTTE.md`, pendiente de tu aprobación.

### Fase 3 — Pedidos de punta a punta
- `[SU]` Al reenviar un pedido a Flystock, guardar el vínculo pedido ↔ revendedor (id del pedido de Flystock y número) para que aparezca en "Mis pedidos" de la app.
- `[FS]` Endpoint interno para leer el estado de un pedido por id (y/o webhook de cambio de estado hacia Surtte).
- `[SU]` Sincronizar el estado hacia la app (consulta bajo demanda al abrir el pedido; actualización periódica o webhook después).
- `[FS]` Marcar el pedido como venido de un revendedor (nombre del afiliado y número) para que el dueño lo vea en `/ordenes`.
- Listo cuando: el dueño cambia un pedido a "enviado" en Flystock y el revendedor lo ve en la app.

> **Estado Fase 3:** lado Flystock hecho (lectura interna de pedidos + aviso de cambio de estado, 6 pruebas en verde, sin desplegar). Lado Surtte como propuesta en `FLIMAS-FASE3-SURTTE.md`.

### Fase 4 — Avisos
- `[SU]` Avisos de productos nuevos de los catálogos vinculados (ya existe para públicos; extender a los afiliados).
- `[SU]` Aviso push al revendedor cuando cambia el estado de su pedido.
- `[FS]` Hook al cambiar el estado de un pedido de catálogo para avisar a Surtte.

### Fase 5 — Pulido del traductor y casos límite
- Variantes arbitrarias (no solo color/talla), niveles de precio, cantidades libres sin expandir a 1..100, stock por variante.
- Casos: teléfono con indicativo distinto, afiliado repetido en varias tiendas, tienda sin plan de Catálogos, catálogo desactivado.
- Pruebas: servicio del puente con respuestas simuladas, sin llamar a producción.

### Fase 6 — Despliegue y revisión manual
- Orden: Flystock (código) → migraciones de Surtte (SQL revisado) → Surtte → app.
- Variables nuevas: `FLYSTOCK_API_URL` y la llave interna en Surtte (la de Flystock ya existe).
- Se necesita una app nueva en tiendas solo si cambian pantallas; hasta la Fase 2 no.

## 6. Reglas del proyecto a respetar

- `ios-catalogos/CLAUDE.md`: Surtte es producción, sin entorno de pruebas; **nunca ejecutar migraciones sin mostrar el SQL y recibir aprobación**; no tocar `/notifications/verify*`; avisar qué archivos requieren redespliegue.
- En Flystock, los cambios son aditivos y no rompen los endpoints existentes.

## 7. Siguiente paso
Empezar por la Fase 1 en `flystock-backend` (solo código, sin ejecutar nada) y dejarte el SQL y los cambios de Surtte escritos para revisar.
