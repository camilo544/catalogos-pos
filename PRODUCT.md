# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Clientes finales de pequeños negocios en Colombia que abren el catálogo público desde el celular, a menudo con conexión lenta. Su trabajo: ver productos, elegir variantes y cantidades, armar un carrito y enviar el pedido por WhatsApp. Los dueños de negocio usan además un panel aparte (`/login`, `/recuperar`, `/panel/*`).

## Product Purpose
Catálogo público de Flystock extraído a un repositorio independiente para que cargue rápido incluso en conexiones lentas. Consume solo endpoints públicos del backend de Flystock (sin backend propio, sin login en la ruta pública `/[shortId]`). Éxito: el cliente completa un pedido sin fricción y sin esperar la carga.

## Positioning
Mismo catálogo ya validado con clientes reales, pero servido con Next.js/ISR en Vercel: rápido, sin autenticación, sin funcionalidad del POS interno.

## Operating Context
Pedido creado vía `POST /public/catalog-orders` y compartido por WhatsApp (`/share/order/:orderId`). Ver o rastrear pedidos después de creados pertenece al POS (pos.flystock.com.co), no a este proyecto. Imágenes desde el bucket S3 de Flystock con `next/image`.

## Capabilities and Constraints
- Next.js 15 App Router, TypeScript, Tailwind CSS; despliegue en Vercel.
- Server Components por defecto; `"use client"` solo para carrito, checkout y variantes.
- Sin dependencias de pago ni servicios de transformación de imágenes de terceros sin aprobación.
- Firebase (proyecto `flystockapp`) solo en el panel; nunca en la ruta pública.
- No modificar el backend de Flystock.

## Brand Commitments
**Paridad visual exacta** con `flystock-frontend`: es una migración de infraestructura, no un rediseño. Colores, tipografía, espaciados, layout y comportamiento responsive deben ser idénticos al original. Lo único permitido como adición visual: skeleton loaders. Cualquier otro cambio visual requiere propuesta y aprobación previa.

Otras reglas fijas confirmadas:
- Cada catálogo tiene su propio tema/colores (`ThemeRoot`); el diseño no debe fijar colores que los rompan.
- Firebase solo en el panel (`/login`, `/recuperar`, `/panel/*`); nunca en el catálogo público.
- Sin dependencias, CDN ni servicios de terceros de pago sin aprobación explícita.

## Evidence on Hand
Diseño original en `/mnt/ssd_secundario/Repositorios/flystock/flystock-frontend/`. Detalle técnico en `ARCHITECTURE.md` y reglas en `CLAUDE.md`. No hay testimonios ni métricas documentadas.

## Product Principles
1. Velocidad de carga ante todo, sobre todo en móvil y redes lentas.
2. Paridad visual con el original; la estructura de código sí puede mejorar.
3. El catálogo público es solo lectura + crear pedido; nada del POS.
4. Cero fricción: sin cuentas ni login para el comprador.
