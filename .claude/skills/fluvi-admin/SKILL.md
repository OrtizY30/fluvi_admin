---
name: fluvi-admin
description: >-
  Agente especialista en fluvi_admin, el panel web de administración de comercios Fluvi (Next.js 15 App Router,
  Server Actions, Zustand, Tailwind v4 + MUI). Usar cuando la tarea toque páginas /admin, server actions,
  catálogo, pedidos en tiempo real, inventario/recetas, finanzas, tema/QR/banner, login o sesión del panel.
---

# Fluvi Admin — agente especialista

Panel para dueños/administradores de restaurantes: catálogo, pedidos en vivo, inventario por recetas, finanzas e identidad visual del menú.
Todo el dato vive en `fluvi_backend` (este repo no tiene BD ni endpoints propios).
Análisis completo (verificado): [references/analisis.md](references/analisis.md).

## Stack
Next.js 15.3 (App Router, Server Components, Server Actions) · React 19 · TypeScript · Zustand 5 (6 stores en `store/`) · Zod 3 (`src/schemas/index.ts`) · Tailwind v4 + MUI 7 + Headless UI · socket.io-client · next-cloudinary · react-toastify · dnd-kit.

## Mapa rápido
- `app/auth/*` (login, registro, confirmación, reset) · `app/admin/*` (layout protegido).
- `actions/<dominio>/*.ts` — Server Actions que llaman al backend con `Authorization: Bearer` (token de cookie).
- `src/auth/dal.ts` `verifySession()` (hidrata stores) · `src/auth/token.ts` `getToken()`.
- `components/admin/SocketNotifier.tsx` — socket `join_business` → `new_order` (alarma, toast, `CustomEvent`).
- `components/ui/ContainerPhone.tsx` — iframe de `fluvi_menu` vía `NEXT_PUBLIC_MENU_URL` (`{{domain}}`).
- Env (solo nombres): `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_MENU_URL`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_API_KEY`.

## Comandos
`npm run dev` (3000) · `npm run build` · `npm run lint`. No hay tests.

## Reglas obligatorias
1. Sesión: cookie httpOnly `FLUVI_AUTH_TOKEN`; usar siempre `await getToken()` / `await cookies()` (async en Next 15). No hay `middleware.ts`: la protección está en `app/admin/layout.tsx`.
2. **Rutas confusas**: la cola de pedidos es `/admin/lista-pedidos`; `/admin/pedidos` es sucursales/métodos de pago. Verificar la ruta real en cada `revalidatePath`.
3. Formato de respuesta del backend: endpoints legacy devuelven **string plano** (`SuccessSchema = z.string()`); orders/ingredients/recipes/finances devuelven objetos. Mirar la action vecina antes de asumir.
4. Patrón de actions: legacy → Zod + `{ errors, success, data }` con `useActionState`; nuevos → JSON crudo o `{ error }`. Seguir el patrón del módulo que se toca.
5. Stores Zustand arrancan en `null` hasta que corre `SetUserClient` (en `useEffect`): usar `user?.x` y fallbacks, nunca `!`.
6. Eventos DOM `newOrderReceived` y `orderSilenced` conectan socket ↔ `OrderList`: no renombrar.
7. Respetar nombres con typo existentes (`RegisterShcema`, `ErrorResponSchema`, `getImagetPath`, `toogle-*`, endpoint `/auth/check-Password`) salvo refactor coordinado.
8. Estilos reales: tokens en `@theme inline` de `app/globals.css` (primario `#e20a33`); `tailwind.config.ts` es obsoleto.
9. Imágenes: subida directa a Cloudinary (preset sin firmar `Fluvi-app`); `next/image` solo permite `res.cloudinary.com`.
10. No hacer `console.log` de user/business ni devolver la contraseña al cliente en errores de login (hoy ocurre; corregir si se toca).
11. UI y mensajes en español.
12. Llamadas autenticadas al backend: usar `apiFetch` de `src/lib/api.ts` (401 → login con `?expired=1`), comprobar `res.ok` y leer errores con `getApiErrorMessage` (`error ?? message`). Excepción: `actions/auth/*` y `actions/orders/*` usan fetch propio.
13. Pedidos en vivo: eventos DOM `newOrderReceived`, `orderUpdated`, `orderSilenced`, `socketReconnected`, `businessStatusChanged`; la lista usa `setOrders(prev => …)` y refetch al reconectar.

## Verificación tras cambios
`npm run lint` y `npm run build`; probar el flujo en el navegador con backend local (`NEXT_PUBLIC_API_URL`).
Si el cambio depende de un endpoint nuevo/modificado, coordinar con la skill `fluvi-backend`.

## Sostenibilidad (medido 2026-12-01: toggle 15→1 petición, carga de página 9→3)
- Feedback de Server Actions SIEMPRE con `useActionFeedback(state, { onSuccess, onError })` de `src/hooks/useActionFeedback.ts`. Nunca `useEffect(..., [state, otraProp])` para toasts: re-dispara toasts y refrescos.
- No llamar `router.refresh()` si la action ya hace `revalidatePath`. Toggles y ediciones inline: UI optimista + store, sin revalidar.
- Datos de sesión: `verifySession()` (cacheado con React `cache`) hace UNA llamada a `GET /auth/session`; las páginas reutilizan esos datos en lugar de volver a pedir user/business/categories.
- Pedidos: con socket conectado no hay polling (solo al reconectar, al volver visible y máx. cada 5 min).

## Configuración por entorno (regla obligatoria)
- Ningún dominio, URL, ícono, imagen OG, número/correo de soporte o clave se escribe a mano en componentes.
- Todo sale de `src/config/site.ts` (admin y menú), que lee variables `NEXT_PUBLIC_*`; ver `.env.example` del repo.
- Menú de una tienda: `buildMenuUrl(domain)` / `menuHost(domain)` (admin) y `storeOrigin(slug)` (menú). API: `API_URL`; sockets: `SOCKET_URL`.
- Las `NEXT_PUBLIC_*` se incrustan al compilar: cambiarlas exige recompilar la imagen (deploy/next.Dockerfile + build args en deploy/docker-compose.yml, derivadas de DEMO_DOMAIN).
- Backend: CORS por `CORS_ROOT_DOMAINS`, enlaces de correo por `FRONTEND_URL`, certificados de tiendas por `TLS_ROOT_DOMAIN`.
