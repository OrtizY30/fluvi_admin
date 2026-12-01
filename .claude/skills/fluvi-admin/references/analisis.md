# Informe Técnico de Arquitectura — `fluvi_admin`

## 1. Propósito del proyecto y usuarios

`fluvi_admin` (paquete `fluvi_front_web` en [package.json](../../../../package.json#L3)) es el **panel de administración web SaaS** del ecosistema Fluvi. Permite a **dueños y administradores de restaurantes, cafeterías, bares y negocios de comida** gestionar de forma centralizada:

- Catálogo del menú digital (categorías, productos, variantes, grupos de modificadores/adicionales, orden drag-and-drop y disponibilidad).
- Operación diaria de pedidos recibidos en tiempo real (alertas sonoras/visuales, confirmación con descuento de inventario, estados y control SLA).
- Inventario de insumos, compras/stock, mermas, importación masiva y recetas/escandallos por producto, variante o modificador.
- Finanzas (ingresos, COGS, gastos operativos, mermas, rentabilidad por producto y métodos de pago).
- Identidad visual del menú digital (logo, portada, banner promocional, paleta de tema, código QR descargable) y datos del negocio (sucursales, horarios, apertura/cierre, redes sociales, métodos de pago).

**Usuarios objetivo:** exclusivamente comerciantes/administradores autenticados (no clientes finales ni superadmin multi-tenant global).

---

## 2. Stack y versiones clave

Basado en [package.json](../../../../package.json):

- **Framework y Runtime:** Next.js `15.3.3` (App Router, Server Components y Server Actions), React `19.0.0`, TypeScript `^5`, Node types `^20`.
- **Estilos y UI (múltiples librerías coexistentes):**
  - Tailwind CSS `^4.1.11` (`@tailwindcss/postcss`, configurado vía `@theme inline` en [app/globals.css](../../../../app/globals.css#L1-L22)).
  - Material UI `@mui/material` `^7.1.1` + `@emotion/react` / `@emotion/styled` `^11.14.0` (drawers, tablas, acordeones, modales, autocomplete).
  - `@headlessui/react` `^2.2.7`, `@chakra-ui/pin-input` `^2.1.0` (OTP de 6 dígitos), `react-select` `^5.10.2`, `react-colorful` `^5.6.1`, `react-phone-number-input` `^3.4.12`.
  - Iconografía mixta: `lucide-react` `^0.535.0`, `@heroicons/react` `^2.2.0`, `@mui/icons-material` `^7.2.0`, `react-icons` `^5.5.0`.
- **Estado global:** Zustand `^5.0.5` (6 stores en [store/](../../../../store)).
- **Validación y tipado:** Zod `^3.25.56` ([src/schemas/index.ts](../../../../src/schemas/index.ts)).
- **ORM / Base de datos:** **Ninguno** (frontend puro; toda la persistencia vive en `fluvi_backend`).
- **Otras librerías relevantes:** `socket.io-client` `^4.8.3` (tiempo real), `next-cloudinary` `^6.16.0` (widget de subida), `use-sound` `^5.0.0` (alarma de pedidos), `react-toastify` `^11.0.5`, `@dnd-kit/sortable` `^10.0.0`, `react-qr-code` `^2.0.18`, `html-to-image` `^1.11.13`, `date-fns` `^4.1.0`, `libphonenumber-js` `^1.12.11`, `server-only` `^0.0.1`. (`cloudinary` y `cors` figuran instaladas pero no se importan en el código).

---

## 3. Estructura de carpetas

```text
fluvi_admin/
├── actions/          # Next.js Server Actions ("use server") agrupadas por dominio:
│   ├── auth/         # login, registro, confirmación, reset password, logout
│   ├── branch/       # CRUD sucursales
│   ├── category/     # CRUD y reordenamiento de categorías
│   ├── finances/     # resumen financiero, gastos, top productos, pagos, consumo
│   ├── horary/       # horarios y toggle abierto/cerrado del negocio
│   ├── inventory/    # insumos, stock, mermas, historial, importación masiva, recetas
│   ├── modifier/     # CRUD modificadores individuales
│   ├── modifiersGroup/ # CRUD grupos de modificadores
│   ├── orders/       # listado, confirmación y cambio de estado de pedidos
│   ├── paymentMethod/# CRUD y toggle de métodos de pago
│   ├── product/      # CRUD, reordenamiento, disponibilidad y asignación de modificadores
│   ├── profile/      # perfil del negocio, tema y banner
│   ├── socials/      # redes sociales
│   ├── variant/      # CRUD variantes
│   └── variantGroup/ # CRUD grupos de variantes
├── app/              # Rutas App Router
│   ├── auth/         # login, register, confirm-account, forgot-password, new-password
│   └── admin/        # layout protegido + productos, lista-pedidos, pedidos, inventario,
│                     # finanzas, setting-business, setting-theme, qr-code, banner,
│                     # soporte, configuracion/{cuenta,seguridad,suscripcion}
├── components/       # Componentes Client/UI organizados por módulo (admin, auth, banner,
│                     # categories, configuracion, finanzas, horary, inventory,
│                     # modifiersGroup, orders, pedidos, products, profile, qr-code,
│                     # sociales, soporte, theme, tiendas, ui, variantGroup)
├── public/           # Assets estáticos (logos SVG/PNG, sonidos notification.mp3/.ogg)
├── src/
│   ├── auth/         # dal.ts (verifySession) y token.ts (lectura de cookie JWT)
│   ├── data/         # getModifiers.ts (helper server-only)
│   ├── schemas/      # index.ts (todos los schemas Zod y tipos inferidos)
│   └── utils/        # index.ts (formatCurrency multi-país, formatDate, getImagetPath)
└── store/            # Stores Zustand: User, Business, Categories, Modifiers, Horaries, Social
```

---

## 4. Comandos

Scripts definidos en [package.json](../../../../package.json#L6-L11):

| Comando | Acción |
| --- | --- |
| `npm run dev` | Inicia servidor de desarrollo Next.js (`next dev`, puerto por defecto 3000). |
| `npm run build` | Compila la aplicación para producción (`next build`). |
| `npm run start` | Sirve el build de producción (`next start`). |
| `npm run lint` | Ejecuta ESLint (`next lint`, config en [eslint.config.mjs](../../../../eslint.config.mjs)). |

- **Tests:** No existen suites ni runner de pruebas configurados.
- **Migraciones:** No aplican en este repositorio (se gestionan en `fluvi_backend`).

---

## 5. Variables de entorno

Solo nombres (sin valores), extraídos del entorno local y referencias `process.env` del código:

- `NEXT_PUBLIC_API_URL`: URL base del API de `fluvi_backend` (p. ej. `.../api`). También se deriva la URL del servidor Socket.IO eliminando el sufijo `/api` en [SocketNotifier.tsx](../../../../components/admin/SocketNotifier.tsx#L104).
- `NEXT_PUBLIC_MENU_URL`: Plantilla URL de `fluvi_menu` con marcador `{{domain}}` (p. ej. `https://{{domain}}.fluvi.shop/menu`) usada en la vista previa móvil de [ContainerPhone.tsx](../../../../components/ui/ContainerPhone.tsx#L20).
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`: Nombre del cloud de Cloudinary consumido internamente por `next-cloudinary` (`CldUploadWidget`).
- `NEXT_PUBLIC_CLOUDINARY_API_KEY`: API key pública de Cloudinary para el widget/SDK.
- `CLOUDINARY_API_SECRET`: Secreto de Cloudinary presente en `.env` (no referenciado explícitamente en el código fuente actual).
- `NODE_ENV`: Entorno de ejecución (referenciado solo en una línea comentada de [authenticate-user-action.ts](../../../../actions/auth/authenticate-user-action.ts#L68)).

---

## 6. Dominio

Modelado en [src/schemas/index.ts](../../../../src/schemas/index.ts):

- **User (`UserSchema`)**: `id`, `name`, `domain` (subdominio público del menú), `email`, `phone`, `country`, `subscriptionType` (`FREE | BASIC | PREMIUM`), `subscriptionEnd`, `isActive`. Relación `1:1` con `Business`.
- **Business (`businessSchema` / `BusinessApiResponseSchema`)**: `id`, `name`, `description`, `image`, `logo`, `banner`, `popups`, `isOpen`, `userId`. Agrega `Theme` (`1:1`), `SocialMedia` (`1:1`), `Horary[]`, `Branch[]`, `PaymentMethod[]`, `Category[]`, `ModifierGroup[]`.
- **Catálogo**:
  - `Category` (`position`, `products[]`) `1:N` → `Product` (`price`, `position`, `isAvailable`, `isOnSale`, `discount`, `image`).
  - `Product` `1:1` (opcional) → `VariantGroup` (`title`) `1:N` → `Variant` (`name`, `price`, `discount`).
  - `Product` `N:M` ↔ `ModifierGroup` (`required`, `maxSelections`, `selectionType`) `1:N` → `Modifier` (`name`, `price`).
- **Inventario y Recetas**:
  - `Ingredient`: `name`, `stock`, `minStock`, `unit` (`GRAMS | MILLILITERS | UNITS | KILOGRAMS | LITERS`), `averageCost`, `costPrice`, `expirationDate`.
  - `IngredientMovement`: kardex `IN | OUT` (`quantity`, `previousStock`, `newStock`, `cost`, `description`).
  - `RecipeItem`: vincula `ingredientId` + `quantity` polimórficamente a `productId`, `variantId` o `modifierId` para cálculo de COGS y descuento automático al confirmar pedidos.
- **Pedidos (`OrderSchema`)**: `id`, `ticketNumber`, `businessId`, `total`, datos del cliente (`customerName`, `customerPhone`, `customerEmail`, `address`, `notes`), `paymentMethod`, `status` (`PENDING | CONFIRMED | DELIVERED | CANCELLED`), `items[]` (`productId`, `variantId`, `quantity`, `unitPrice`, `costAtSale`, `subtotal`, `modifiers[]`).
- **Finanzas** (interfaces en [FinancesDashboard.tsx](../../../../components/finanzas/FinancesDashboard.tsx#L33-L91)): `SummaryData` (revenue, cogs, grossProfit, expenses, waste, netProfit + periodo previo), `ExpenseItem` (`RENT | UTILITIES | SALARIES | MARKETING | MAINTENANCE | OTHER`), `ProductProfitItem`, `PaymentMethodItem`, `InventoryConsumptionItem`.

---

## 7. Integraciones

- **Rutas que expone:** Ningún endpoint REST (`app/api/` no existe). Solo páginas SSR/CSR y Server Actions internas de Next.js.
- **Conexión con `fluvi_backend`:**
  - Base URL: `NEXT_PUBLIC_API_URL`.
  - **Autenticación:** `POST /auth/login` devuelve un JWT plano (JSON string), almacenado en la cookie `httpOnly` `FLUVI_AUTH_TOKEN` ([authenticate-user-action.ts](../../../../actions/auth/authenticate-user-action.ts#L61-L69)). Cada Server Action / Server Component lee el token con [getToken()](../../../../src/auth/token.ts) y lo envía en `Authorization: Bearer <token>`.
  - **Endpoints REST consumidos:**
    - Auth: `/auth/login`, `/auth/create-account`, `/auth/confirm-account`, `/auth/forgot-password`, `/auth/validate-token`, `/auth/reset-password/:token`, `/auth/user`, `/auth/business`, `/auth/check-Password`.
    - Negocio: `/profile`, `/profile/banner`, `/theme`, `/theme/:id/field`, `/business/branch`, `/business/branch/:id`, `/business/horary`, `/business/horary/:id`, `/business/open-close`, `/business/social`, `/business/social/:id`, `/business/payment-method`, `/business/payment-method/:id`, `/business/payment-method/:id/toggle`.
    - Catálogo: `/categories`, `/categories/order`, `/categories/:id`, `/categories/:id/field`, `/products/category/:catId`, `/products/order`, `/products/:id`, `/products/:id/field`, `/products/:id/toggle-availability`, `/products/:id/modifiers`, `/variantsGroup/:prodId/variantsGroup`, `/variantsGroup/:id`, `/variants/:groupId/`, `/variants/:id`, `/variants/:id/field`, `/modifiersGroup`, `/modifiersGroup/:id`, `/modifiersGroup/:id/field`, `/modifiers/:groupId`, `/modifiers/:id`, `/modifiers/:id/field`.
    - Pedidos: `GET /v1/internal`, `POST /v1/internal/:id/confirm`, `PUT /v1/internal/:id/status`.
    - Inventario/Recetas: `/ingredients`, `/ingredients/:id`, `/ingredients/:id/add-stock`, `/ingredients/:id/record-waste`, `/ingredients/:id/movements`, `/ingredients/bulk`, `/recipes`, `/recipes/:id`, `/recipes/product/:id`.
    - Finanzas: `/finances/summary`, `/finances/expenses`, `/finances/expenses/:id`, `/finances/top-products`, `/finances/payment-methods`, `/finances/inventory-consumption`.
  - **Tiempo real (Socket.IO):** [SocketNotifier.tsx](../../../../components/admin/SocketNotifier.tsx#L103-L140) se conecta al host de `fluvi_backend`, emite `join_business` con `businessId` y escucha `new_order`, disparando alarma sonora, parpadeo del título, toast y el evento DOM `newOrderReceived`.
- **Conexión con otros proyectos Fluvi:**
  - **`fluvi_menu`:** Se embebe en un `<iframe>` simulador de teléfono en [ContainerPhone.tsx](../../../../components/ui/ContainerPhone.tsx#L48-L57) usando `NEXT_PUBLIC_MENU_URL` (`{{domain}}`), y se generan códigos QR/enlaces hacia `https://${user.domain}.fluvi.shop` en [QrContent.tsx](../../../../components/qr-code/QrContent.tsx#L22). Los pedidos creados desde `fluvi_menu` llegan vía `fluvi_backend` + Socket.IO.
  - **`fluvi_app` / `fluvi-landing`:** Sin integración directa en código; comparten únicamente `fluvi_backend` y dominio `fluvi.shop` / `fluvi.app`.
- **Servicios externos:**
  - **Cloudinary:** Subida directa desde cliente vía `CldUploadWidget` (`uploadPreset="Fluvi-app"`, recorte en cliente) en [ImageUpload.tsx](../../../../components/products/ImageUpload.tsx#L23-L45), [BannerImageForm.tsx](../../../../components/banner/BannerImageForm.tsx#L38-L54) y perfil; solo se persiste la `secure_url` en `fluvi_backend`.
  - **WhatsApp:** Enlaces `wa.me` para compartir QR ([QrShare.tsx](../../../../components/qr-code/QrShare.tsx#L36)) y botón flotante de soporte ([FloatingSupportButton.tsx](../../../../components/soporte/FloatingSupportButton.tsx#L8)).
  - **Pagos / Firebase:** No hay pasarela de pagos ni Firebase integrados (la pantalla de suscripciones es maqueta estática).

---

## 8. Convenciones de código y patrones

- **Idioma:** UI, mensajes de validación Zod, toasts y comentarios en **español** (con nombres de variables, archivos y rutas en **spanglish**: `lista-pedidos`, `setting-business`, `horary`, `toogle-*`).
- **Arquitectura de datos:**
  - Protección de `/admin/*` en el layout servidor [app/admin/layout.tsx](../../../../app/admin/layout.tsx#L48-L49) vía `verifySession()` ([src/auth/dal.ts](../../../../src/auth/dal.ts#L15)), que hidrata los 6 stores de Zustand en cliente mediante [SetUserClient.tsx](../../../../components/setUserClient.tsx).
  - No existe `middleware.ts`.
  - Mutaciones mediante **Server Actions** (`actions/<dominio>/*.ts`) invocadas con `useActionState` (React 19) en formularios clásicos o llamadas directas `async/await` en módulos más recientes (`orders`, `inventory`, `finances`).
  - Ediciones inline tipo "campo a campo" mediante `PATCH .../:id/field` con `{ field, value }`.
- **Validación y errores:** Formularios legacy validan con Zod en la Server Action y devuelven `{ errors: string[], success: string, data }`; módulos nuevos (`inventory`, `orders`, `finances`) omiten Zod en la action y devuelven el JSON crudo o `{ error: string }`. Notificaciones vía `react-toastify` envueltas en `<FluviToast />`.
- **Alias de importación:** `@/*` apunta a la raíz del proyecto ([tsconfig.json](../../../../tsconfig.json#L22-L24)).

---

## 9. Flujos críticos

1. **Login y sesión:**
   - [app/auth/login/page.tsx](../../../../app/auth/login/page.tsx) → [LoginForm.tsx](../../../../components/auth/LoginForm.tsx) invoca `authenticate` ([authenticate-user-action.ts](../../../../actions/auth/authenticate-user-action.ts)).
   - Valida con `LoginSchema`, llama `POST /auth/login`, guarda JWT en cookie `FLUVI_AUTH_TOKEN` y ejecuta `redirect("/admin/productos")`.
   - [app/admin/layout.tsx](../../../../app/admin/layout.tsx) ejecuta `verifySession()` ([src/auth/dal.ts](../../../../src/auth/dal.ts)): lee token, consulta secuencialmente `/auth/user`, `/auth/business`, `/modifiersGroup`, `/business/horary`, `/business/social`, `/categories` e hidrata Zustand con [SetUserClient.tsx](../../../../components/setUserClient.tsx).
2. **Recepción y gestión de pedidos en tiempo real:**
   - [SocketNotifier.tsx](../../../../components/admin/SocketNotifier.tsx) (montado en el layout admin) recibe `new_order`, inicia alarma sonora/título y dispara `CustomEvent("newOrderReceived")`.
   - [app/admin/lista-pedidos/page.tsx](../../../../app/admin/lista-pedidos/page.tsx) carga pedidos iniciales vía `getOrders()` y renderiza [OrderList.tsx](../../../../components/orders/OrderList.tsx) (escucha `newOrderReceived`, agrupa por fecha y calcula alertas SLA a 10 y 15 min).
   - Al confirmar (`confirmOrder` en [order-actions.ts](../../../../actions/orders/order-actions.ts#L6-L37)) se llama `POST /v1/internal/:id/confirm` (el backend descuenta recetas del stock), actualiza estado local y silencia la alarma (`orderSilenced`). Al entregar llama `PUT /v1/internal/:id/status`. [OrderDetailsDrawer.tsx](../../../../components/orders/OrderDetailsDrawer.tsx) muestra ítems, COGS, margen y materia prima calculada.
3. **Inventario, recetas y finanzas:**
   - [app/admin/inventario/page.tsx](../../../../app/admin/inventario/page.tsx) → [IngredientList.tsx](../../../../components/inventory/IngredientList.tsx) opera CRUD, ingreso de stock (`addStock`), mermas (`recordWaste`), historial (`getMovements`) e importación masiva (`bulkImportIngredients`) vía [ingredients-actions.ts](../../../../actions/inventory/ingredients-actions.ts).
   - Desde productos/variantes/modificadores, [RecipeManager.tsx](../../../../components/inventory/RecipeManager.tsx) vincula insumos con [recipes-actions.ts](../../../../actions/inventory/recipes-actions.ts).
   - [FinancesDashboard.tsx](../../../../components/finanzas/FinancesDashboard.tsx) consulta [finances-actions.ts](../../../../actions/finances/finances-actions.ts) por rango de fechas para consolidar KPIs, gastos y rentabilidad.

---

## 10. Deuda técnica, riesgos, bugs probables y seguridad

### Seguridad
- **Cookie de sesión insegura:** En [authenticate-user-action.ts:67-68](../../../../actions/auth/authenticate-user-action.ts#L67-L68) `sameSite: "lax"` y `secure: process.env.NODE_ENV === "production"` están comentados (riesgo CSRF / transmisión sin HTTPS). Además, ante error de login devuelve la contraseña en texto plano al estado cliente (`data: loginCredentials`).
- **Socket.IO sin autenticación:** [SocketNotifier.tsx:105-111](../../../../components/admin/SocketNotifier.tsx#L105-L111) se conecta sin JWT y emite `join_business` con un `businessId` numérico; si el backend no autentica el socket, cualquiera podría escuchar pedidos de otro negocio.
- **Verificación de contraseña rota al borrar grupo de modificadores:** [delete-group-action.ts:25-35](../../../../actions/modifiersGroup/delete-group-action.ts#L25-L35) llama a `/auth/check-Password` sin `body` e ignora la respuesta antes de ejecutar el `DELETE`.
- **Logs con datos sensibles:** [app/admin/layout.tsx:51](../../../../app/admin/layout.tsx#L51) hace `console.log(business, user)` en cada render del panel.

### Bugs concretos
- **Rewrite de Vercel rompe App Router:** [vercel.json:2-7](../../../../vercel.json#L2-L7) reescribe `/(.*)` a `/`, patrón SPA incompatible con rutas SSR de Next.js.
- **`cache: "no-store"` dentro de `headers`:** [app/admin/productos/page.tsx:12-15](../../../../app/admin/productos/page.tsx#L12-L15) pasa `cache: "no-store"` como header HTTP en lugar de opción de `fetch()`.
- **`revalidatePath` hacia rutas incorrectas:** [order-actions.ts:30,53](../../../../actions/orders/order-actions.ts#L30-L53) revalida `/admin/pedidos` (página de sucursales/pagos) en vez de `/admin/lista-pedidos`; [delete-category-action.ts:77](../../../../actions/category/delete-category-action.ts#L77) revalida `/admin/product` (inexistente) en vez de `/admin/productos`.
- **Enlaces 404 en el Sidebar:** [MenuPedidos.tsx:15](../../../../components/admin/MenuPedidos.tsx#L15) enlaza a `/admin/tiendas` y [MenuInventory.tsx:14](../../../../components/admin/MenuInventory.tsx#L14) a `/admin/inventario/movimientos`; ninguna de ambas rutas existe.
- **Crash potencial por hidratación tardía de Zustand:** [ProductDetails.tsx:53](../../../../components/products/ProductDetails.tsx#L53) usa `user!.country!`, pero `SetUserClient` llena el store dentro de `useEffect` (después del primer render).
- **Home y fallback incompletos:** [app/page.tsx:52](../../../../app/page.tsx#L52) renderiza `"hola mundo en next js"`; [app/admin/layout.tsx:52](../../../../app/admin/layout.tsx#L52) devuelve `<div>hrlo</div>`.
- **Módulos de configuración sin implementar:** [ConfigurationForm.tsx](../../../../components/configuracion/ConfigurationForm.tsx) (hardcodea `freshcoffee.fluvi.net`), [ConfigurationPassword.tsx](../../../../components/configuracion/ConfigurationPassword.tsx) y [ConfigurationSuscription.tsx](../../../../components/configuracion/ConfigurationSuscription.tsx) son UI estática sin handlers ni conexión al backend.
- **Errores menores de validación/formato:** `path: ["password_confirmation."]` (punto final erróneo) en [src/schemas/index.ts:24,47](../../../../src/schemas/index.ts#L24-L47); `QrContent.tsx:22` hardcodea `https://${user.domain}.fluvi.shop` ignorando `NEXT_PUBLIC_MENU_URL`; `SocketNotifier.tsx:120` hardcodea formato `es-CO`/`COP`.

### Deuda técnica y rendimiento
- **Waterfall en `verifySession()`:** [src/auth/dal.ts:25-103](../../../../src/auth/dal.ts#L25-L103) ejecuta 6 `fetch` secuenciales en cada carga de `/admin/*` sin `Promise.all` y sin comprobar `req.ok` antes de `.json()`; además `/categories` se vuelve a pedir en `/admin/productos`.
- **Configuración de estilos duplicada y bundle pesado:** Coexisten Tailwind v4 (`app/globals.css`, color primario `#e20a33`) y un [tailwind.config.ts](../../../../tailwind.config.ts) obsoleto (`#FF3A0F`), junto con MUI v7, Headless UI, Chakra Pin Input y 4 librerías de iconos.
- **Sin tests, sin manejo de expiración de token en Server Actions** y múltiples archivos con typos en el nombre (`toogle-*`, `RegisterShcema`, `ErrorResponSchema`, `getImagetPath`).

---

## 11. Reglas y gotchas que un agente DEBE saber antes de tocar código

1. **No confundir `/admin/pedidos` con `/admin/lista-pedidos`:** `/admin/pedidos` gestiona *sucursales y métodos de pago*; la cola operativa de pedidos está en `/admin/lista-pedidos`. Al usar `revalidatePath`, verifica siempre la ruta real.
2. **Next.js 15 `cookies()` es asíncrono:** Usa siempre `await getToken()` ([src/auth/token.ts](../../../../src/auth/token.ts)) o `await cookies()`; nunca lo trates como síncrono.
3. **Respetar nombres con typos existentes salvo refactor coordinado:** Varios imports dependen de `RegisterShcema`, `ErrorResponSchema`, `getImagetPath`, `toogle-*` y el endpoint case-sensitive `/auth/check-Password`.
4. **Estilos reales en Tailwind v4:** Los tokens activos (`brand-primary`, `surface-base`, `.btn`, `.input`) viven en `@theme inline` dentro de [app/globals.css](../../../../app/globals.css), **no** en `tailwind.config.ts`.
5. **Hidratación de Zustand en `/admin/*`:** `useUserStore` y `useBusinessStore` empiezan en `null` en el primer render cliente hasta que corre `SetUserClient`; protege siempre con optional chaining (`user?.country`) y fallbacks.
6. **Contrato con `fluvi_backend`:** Las respuestas exitosas de muchos endpoints legacy devuelven un **string JSON plano** (parseado con `SuccessSchema = z.string()`), mientras que los módulos nuevos (`orders`, `ingredients`, `finances`, `recipes`) devuelven objetos/arrays JSON. Revisa siempre la Server Action equivalente antes de asumir el formato.
7. **Comunicación Socket → Lista de pedidos:** `SocketNotifier` y `OrderList` se comunican mediante `window.dispatchEvent(new CustomEvent(...))` (`newOrderReceived` y `orderSilenced`); preserva esos nombres de evento si modificas pedidos o notificaciones.
8. **Imágenes y Cloudinary:** El upload ocurre directo en cliente con el preset sin firmar `"Fluvi-app"` y `next.config.ts` solo permite `res.cloudinary.com` y `http://localhost` en `next/image`.
