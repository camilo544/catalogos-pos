# Pendientes — Flystock Catálogos independiente

Regla fija: **no se toca nada del catálogo público (`/[shortId]`)**. Solo panel del administrador y landing.
Diseño: pocos íconos, sin degradados por todos lados, que se vea normal (no "landing de IA").

## Fase 1 — Landing (primera versión lista)
- [x] Imágenes: celular del hero (3D CSS), persona en pasos, vitrina en "Qué incluye"
- [ ] Revisión del usuario y ajustes de texto/colores
- [x] Enlaces legales en el pie
- [x] Estructura AIDA: Atención (hero) · Interés (cómo funciona, beneficios) · Deseo (testimonios ficticios, ejemplo de catálogo) · Acción (contacto/CTA)
- [x] Testimonios ficticios (reemplazar por reales antes de promocionar)
- [x] Reducir íconos y degradados (landing sin íconos ni degradados)
- [x] Mostrar la información como en flystock-catalogos (referencia: `flystock-catalogos/src/pages/Landing.tsx`)

## Páginas legales (Colombia, Ley 1581 de 2012) — empresa: OVIEDOTECH S.A.S.
Referencia: `flystock-catalogos/src/pages/legal/` y `ContactoEliminacion`
- [x] Términos y condiciones (`/terminos`)
- [x] Política de privacidad (`/privacidad`)
- [x] Tratamiento de datos personales (`/tratamiento-datos`)
- [x] Política de cookies (`/cookies`) — sin banner: solo almacenamiento necesario (sesión Firebase, carrito) + Google Fonts
- [ ] Revisión legal por abogado de las páginas (textos adaptados de flystock-catalogos)
- [ ] Actualizar `/privacidad`, `/tratamiento-datos` y `/cookies` cuando exista PWA/notificaciones push
- [x] Reembolsos (`/reembolsos`)
- [x] Soporte / contacto (`/soporte`)
- [x] Contacto para eliminación de datos
- [x] Enlaces a estas páginas en el pie de la landing y del login
- [x] Ajustar textos al producto (Flystock Catálogos): qué datos se recogen aquí

## Órdenes de catálogo (hecho; backend sin desplegar)
- [x] Página `/ordenes`: filtros por estado con contadores, búsqueda, fechas, detalle en modal, cambio de estado con confirmación, número de guía, botón WhatsApp al cliente, imprimir
- [x] (sin desplegar) Backend: filtro `catalogId` (por afiliado/catálogo) en `GET /catalog-orders`
- [x] Actualizar CLAUDE.md: la gestión de órdenes del administrador sí vive en el panel (solo la vista pública del pedido sigue fuera)
- [x] Etiquetas con color, crear orden manual, editar cliente y cantidades, PDF (jsPDF)
- [ ] Notificaciones push (nuevos pedidos, nuevos productos) y PWA — módulo aparte, al final: manifest, service worker, endpoints de suscripción en el backend (existe `push-subscriptions`, revisar), avisar en privacidad/cookies
- [ ] Flimas: construcción de órdenes de revendedores y edición de precios por revendedor (se revisa con la app)

## Panel (después de la landing)
- [ ] Login rediseñado + cambio de contraseña si es temporal
- [x] Estructura del panel (sidebar) e Inicio/dashboard (fluido hasta 2560 px)
- [x] Productos: foto obligatoria, nombre, categoría, un solo precio, sin costo ni stock (asistente de 2 pasos rediseñado)
- [x] Productos: variantes propias del usuario (tipos y opciones) en Nuevo (paso 3) y pestaña Variantes del editor; un solo precio para todas las combinaciones
- [x] Productos: botones en cada tarjeta (ver, editar, eliminar); búsqueda, filtros por estado/categoría y paginación; grilla fluida
- [x] Productos: editor por pestañas (Estado, Fotos, Información, Precio) con vista previa. Falta probar guardar/eliminar contra datos reales
- [x] Productos: activar/inactivar (inactivo = no sale en catálogos públicos)
- [x] Panel: modales (nuevo/editar/ver producto), avisos de éxito y error, diálogos de confirmación y loader de cajitas (FlystockLoader)
- [ ] Aplicar los avisos y confirmaciones al resto de páginas del panel (Catálogos, Red de ventas, Ofertas)
- [x] Productos: duplicar (copia datos, variantes y re-sube las fotos)
- [ ] Productos: restaurar eliminados; precio distinto por combinación (hoy es uno solo); probar crear/duplicar/guardar contra datos reales
- [x] Pantallas grandes: todo el panel es fluido (Inicio, Productos, Catálogos, Órdenes, Red de ventas, Ofertas y Configuración)
- [x] Catálogos: grilla Masonry con portada completa, enlace compartible, botones copiar/WhatsApp/QR/ver/banner/editar/eliminar en modales, contador de vistas
- [ ] Catálogos: editar qué productos incluye un catálogo (hoy solo se editan nombre, descripción, WhatsApp y estado)
- [x] (escrito, SIN DESPLEGAR) Backend: columna `catalogs.view_count` + endpoint público de vista con dedupe por visitante/día + migración SQL 2048
- [x] (escrito, SIN DESPLEGAR) Backend: columna `products.show_in_catalog` (visibilidad en catálogos, independiente de `status` del POS) + filtro en public-catalog + migración SQL 2049
- [x] Enlace compartible en cat.flystock.com.co/share vía rewrite (verificado en local: bot recibe vista previa, persona recibe 302)
- [x] Enlaces de pedido y de producto ahora usan el dominio del catálogo
- [ ] DESPLIEGUE: ejecutar migraciones 2048 y 2049, definir CATALOG_FRONTEND_URL=https://cat.flystock.com.co en el backend y desplegarlo; luego desplegar catalogos-pos
- [ ] Red de ventas
- [ ] Órdenes de catálogo (gestión) — nuevo
- [x] Configuración: logo y banner (con validación y vista previa), información pública (nombre, WhatsApp general, descripción) y cuenta (contraseña). Sin probar guardar contra datos reales
- [ ] Configuración (opcional, no incluido): Facebook Pixel y políticas (términos, garantía, contacto) del POS; el catálogo público de aquí no los muestra. Dominios fuera de alcance
- [ ] PWA (manifest, service worker, instalable)
- [ ] Notificaciones push de pedidos nuevos — **todo nuevo**: flystock-frontend no tiene push; hay que crear endpoints en el backend (existe módulo `push-subscriptions`, revisar)
- [ ] Planes/suscripción separada para solo-catálogos (a futuro)

## Descartado (decisión del usuario)
- Asociar una foto a una opción de variante (ej. foto por color), como en flystock-shop: no se incluye por ahora

## Red de ventas — brechas frente a flystock-catalogos (decisiones tomadas)
- [x] (hecho, sin desplegar el backend) Página pública `/red/<token>`: el afiliado escribe su WhatsApp y recibe su enlace (en flystock-catalogos es lo que más impulsa la red). Falta backend (branding por token + búsqueda por teléfono) y la página
- [ ] **reCAPTCHA** en la búsqueda pública (decidido: al final, ANTES de publicar). Backend: servicio de verificación + llaves; frontend: script de Google en `/red/<token>`; actualizar políticas de privacidad y cookies (Google)
- [x] (hecho, sin desplegar) Varios catálogos base por tienda (hoy flystock-backend permite uno: `bodegas.sales_network_catalog_id`, y debe ser tipo "todos"); flystock-catalogos permite varios con `is_sales_network_parent`
- [x] (hecho, sin desplegar) Herencia en vivo: hoy el afiliado COPIA nombre/banner/descripción al crearse y queda desactualizado si el padre cambia; flystock-catalogos lo resuelve en vivo
- [ ] (al final, con la app Flimas) Imagen de vista previa propia por afiliado: existe en el backend de surtte, pero flystock-catalogos no tiene pantalla para eso
- [ ] Comparar línea a línea la normalización de teléfonos y el Excel (plantilla/validación/importación) entre ambos backends
- [ ] Revisar pedidos de afiliados (a quién llegan, precios ocultos) al hacer la página de Órdenes
- [ ] Revisar bloqueo de la red cuando vence la suscripción (existe `resellerBlocked` en flystock-catalogos)

## Ofertas (rediseñada; falta probar guardar contra datos reales)
- [x] Hecho: tarjetas con estado (activa/programada/pausada/vencida), pestañas con contadores, modal con resumen en vivo y simulador, productos específicos, duplicar, confirmaciones. Antes la página tenía el diseño antiguo: contenedor angosto centrado, formulario en la misma página, `confirm()` del navegador, "$10000.00" sin formato. Rediseñar: ancho fluido, tarjetas o tabla, formulario en modal, confirmaciones y avisos del panel, cantidades/fechas bien formateadas, y comparar con las ofertas de flystock-frontend/flystock-catalogos

## Seguridad de sesiones (implementado, sin probar contra la base real)
- [x] Cambiar o resetear la contraseña revoca los tokens de Firebase (`revokeRefreshTokens`) y todas las sesiones registradas (backend `users.service.ts`)
- [x] Registro propio de sesiones (`user_sessions`, migración 2051): navegador + ubicación aproximada (geoip-lite local, sin guardar IP); header `X-Session-Id`; 401 `SESSION_REVOKED` cierra la sesión en el cliente
- [x] Catálogos (Configuración → Cuenta) y POS (menú de usuario → Seguridad): cambiar contraseña, ver sesiones, cerrar una o todas las demás
- [ ] Probar de punta a punta con dos navegadores tras desplegar (migración 2051 + backend)
- Límite conocido: cerrar un dispositivo solo bloquea a clientes legítimos de Flystock (el token de Firebase sigue válido hasta ~1 h para quien lo robe); "cerrar las demás" tras cambiar contraseña es la defensa real

## App Flimas / revendedores con cuenta (al final)
- [ ] Revisar la app Flimas y el sistema de revendedores con cuenta de surtte (precios por regla, pedidos de canal, notas) y decidir qué traer

## Hecho
- [x] Botón de compartir producto + modal + `?producto=` destacado + endpoint `POST /share/catalog-product` (falta definir `CATALOG_FRONTEND_URL` en el backend)
- [x] Quitar taste-skill
- [x] Categoría: opción "+ Agregar categoría…" en el select que abre un modal pequeño sobre el modal

## Notificaciones y PWA (implementado, sin probar con dispositivos reales)
- [x] PWA instalable (manifest, íconos, service worker con pantalla sin conexión, solo se registra en el panel) y avisos push de pedidos nuevos; activar/desactivar e instalar en Configuración → Notificaciones y app
- [ ] Probar en Android e iPhone tras desplegar (claves VAPID en Railway)
- [ ] Avisos de otros eventos (cambios de estado, productos nuevos) y avisos a los clientes del catálogo: no hechos
