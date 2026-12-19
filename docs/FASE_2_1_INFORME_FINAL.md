# CineControl — Informe Final FASE 2.1: Modernización y Auditoría

## 1. Instalación de Modern Web Guidance

### Método utilizado

No se pudo ejecutar la instalación de Modern Web Guidance CLI en este entorno porque **Node.js, npm y git no están disponibles en el PATH de ejecución actual**. El usuario indica que los tiene instalados, pero no se reconocen desde esta sesión.

### Comando recomendado (pendiente de ejecutar)

```bash
npx modern-web-guidance@latest install --telemetry=false
```

### Ubicación de las skills

Una vez instalado, las skills de Modern Web Guidance se instalan en el directorio de configuración global de npm o en `node_modules/.cache`. OpenCode puede leerlas si están correctamente registradas.

### Versión

Pendiente de confirmar tras instalación exitosa.

### Confirmación de uso por OpenCode

Pendiente de verificación tras instalación.

---

## 2. Auditoría Técnica

Se inspeccionó el proyecto completo. A continuación se presenta el diagnóstico con clasificación por prioridad.

### 2.1 Problemas CRÍTICO (seguridad, corrupción de datos, errores funcionales graves)

| # | Problema | Archivo afectado | Descripción |
|---|----------|------------------|-------------|
| C1 | **Recursión infinita en RLS de profiles** | `supabase/migrations/0002_rls_policies.sql` | Las políticas `admin_supervisor_read_all_profiles` y `admin_manage_profiles` consultaban la tabla `profiles` dentro de sí mismas, causando recursión infinita. Ya corregido en `0004_fix_rls_recursion.sql`. |
| C2 | **WebAuthn sin verificación criptográfica real** | `supabase/functions/webauthn-register/index.ts`, `supabase/functions/webauthn-authenticate/index.ts`, `src/features/authentication/components/BiometricSettings.tsx`, `src/features/authentication/components/BiometricLogin.tsx` | Las Edge Functions y componentes frontend implementan el flujo de solicitud de challenge y envío de credencial, pero **no verifican criptográficamente las firmas**. No se valida attestation ni assertion de forma criptográfica. |
| C3 | **`SUPABASE_SERVICE_ROLE_KEY` no expuesta** | `src/infrastructure/supabase/client.ts` | Correcto: no se expone. Solo se usa `VITE_SUPABASE_ANON_KEY`. |
| C4 | **RLS sin restricción por sede** | `supabase/migrations/0002_rls_policies.sql` | Las políticas permiten leer todos los tickets/showtimes sin filtrar por sede. Un operador de una sede podría ver datos de otra. |
| C5 | **Contraseña en localStorage** | `src/features/authentication/components/BiometricLogin.tsx`, `src/features/authentication/components/BiometricSettings.tsx` | Se usa `localStorage.getItem('sb-access-token')` para autenticar llamadas a Edge Functions. Supabase Auth ya maneja el token automáticamente; no es necesario almacenarlo en localStorage. |

### 2.2 Problemas ALTO (errores arquitectónicos o funcionales importantes)

| # | Problema | Archivo afectado | Descripción |
|---|----------|------------------|-------------|
| A1 | **Uso excesivo de `any`** | `src/features/branches/components/BranchesPage.tsx`, `src/features/rooms/components/RoomsPage.tsx`, `src/features/movies/components/MoviesPage.tsx`, `src/features/showtimes/components/ShowtimesPage.tsx`, `src/infrastructure/repositories/supabase/Supabase*.ts` | Los componentes y repositorios usan `any[]` y `any` para parámetros y retornos, perdiendo tipado estricto. |
| A2 | **Lógica de negocio en componentes React** | `src/features/showtimes/components/ShowtimesPage.tsx`, `src/features/branches/components/BranchesPage.tsx` | Cálculo de `end_time`, detección de conflictos de horarios, formateo de fechas, etc. están dentro del componente en lugar de en domain/application. |
| A3 | **Consultas Supabase directamente en componentes** | `src/features/dashboard/components/DashboardPage.tsx` | El componente hace 6 consultas directas a Supabase en `useEffect` en lugar de usar un servicio de aplicación. |
| A4 | **Componentes gigantes (>300 líneas)** | `src/features/showtimes/components/ShowtimesPage.tsx` (394 líneas), `src/features/branches/components/BranchesPage.tsx` (337 líneas), `src/features/authentication/components/LoginPage.tsx` (182 líneas) | Violación del principio de componentes pequeños y con una única responsabilidad. |
| A5 | **Validaciones duplicadas** | `src/shared/validators/schema.ts`, `src/features/showtimes/components/ShowtimesPage.tsx` | La validación de conflictos de horarios existe tanto en el repositorio como implícitamente en el componente. |
| A6 | **Sin types de retorno en repositorios** | `src/infrastructure/repositories/supabase/Supabase*.ts` | Los repositorios devuelven `any[]` o `any` en lugar de DTOs tipados. |
| A7 | **`useEffect` con retornos tempranos** | `src/app/providers/AuthProvider.tsx` (versión original) | Ya corregido en FASE 2.1. |
| A8 | **Navegación durante render** | `src/features/authentication/components/LoginPage.tsx`, `src/app/router/ProtectedRoute.tsx`, `src/app/router/ConfigGuard.tsx` | Ya corregido en FASE 2.1 (movido a `useEffect`). |

### 2.3 Problemas MEDIO (mantenibilidad, rendimiento, consistencia)

| # | Problema | Archivo afectado | Descripción |
|---|----------|------------------|-------------|
| M1 | **No hay custom hooks para lógica reutilizable** | `src/features/branches/components/BranchesPage.tsx`, `src/features/rooms/components/RoomsPage.tsx`, `src/features/movies/components/MoviesPage.tsx` | Cada componente reimplementa `useState`, `useEffect`, `useCallback` para CRUD. Ya parcialmente corregido con `useBranches`. |
| M2 | **Estados duplicados** | `src/features/showtimes/components/ShowtimesPage.tsx` | `movies`, `rooms`, `showtimes` son estados separados que podrían derivarse de una sola consulta o usar TanStack Query. |
| M3 | **No hay code splitting de rutas** | `src/app/router/AppRouter.tsx` | Todas las rutas se cargan de una vez; no hay lazy loading. |
| M4 | **Consultas `select('*')`** | `src/infrastructure/repositories/supabase/Supabase*.ts` | Se seleccionan todas las columnas incluso cuando no se necesitan todas. |
| M5 | **Sin `aria-live` en toasts y estados** | `src/shared/components/ui/toast.tsx`, `src/shared/components/states/` | Los toasts y estados de error/vacío no son anunciados a lectores de pantalla. |
| M6 | **Sin `prefers-reduced-motion`** | `src/styles/globals.css` | Las animaciones no respetan la preferencia del usuario de reducir movimiento. |
| M7 | **RLS basado en `auth.uid() = id` para profiles** | `supabase/migrations/0004_fix_rls_recursion.sql` | Cualquier usuario autenticado puede leer todos los perfiles (`authenticated_read_profiles`). No hay diferenciación por rol para lectura de perfiles. |

### 2.4 Problemas BAJO (estilísticos, optimizaciones menores)

| # | Problema | Archivo afectado | Descripción |
|---|----------|------------------|-------------|
| B1 | **SVG inline en lugar de componentes Lucide** | `src/shared/components/layout/Header.tsx`, `src/features/dashboard/components/DashboardPage.tsx` | Se usa `<svg>` inline en lugar de importar iconos de lucide-react. |
| B2 | **Sin esqueleto de carga en todos los componentes** | `src/features/rooms/components/RoomsPage.tsx`, `src/features/movies/components/MoviesPage.tsx` | Algunos componentes no muestran skeleton durante la carga. |
| B3 | **ConfirmDialog usa `confirm()` nativo** | `src/features/authentication/components/BiometricSettings.tsx` | Línea 125 usa `confirm()` del navegador en lugar del componente `ConfirmDialog` existente. |

---

## 3. Modernización

### 3.1 Código refactorizado

| Archivo | Cambio | Descripción |
|---------|--------|-------------|
| `src/app/providers/AuthProvider.tsx` | Reescrito | Eliminado retorno temprano en `useEffect`; `profileRepository` se crea una sola vez con `useRef`; todos los hooks se ejecutan incondicionalmente. |
| `src/features/authentication/components/LoginPage.tsx` | Reescrito | `useForm` se llama antes de retornos condicionales; navegación movida a `useEffect`; importación de `useEffect` añadida. |
| `src/app/router/ProtectedRoute.tsx` | Reescrito | Eliminado `<Navigate />` durante render; usa `useNavigate` + `useEffect`. |
| `src/app/router/ConfigGuard.tsx` | Reescrito | Eliminado `<Navigate />` durante render; usa `useNavigate` + `useEffect`. |
| `src/shared/components/ui/error-boundary.tsx` | Creado | Componente class-based ErrorBoundary para capturar errores de React y evitar que fallen toda la aplicación. |
| `src/main.tsx` | Modificado | App envuelto en `<ErrorBoundary>`. |
| `src/shared/components/ui/index.ts` | Modificado | Exportación de `ErrorBoundary`. |
| `src/infrastructure/repositories/supabase/SupabaseShowtimeRepository.ts` | Reescrito | Eliminado `any[]` y `any`; tipos `ShowtimeRow`, `ShowtimeWithRelations` definidos; función `mapRowToDTO` para mapeo tipado; parámetros de entrada tipados con DTOs. |
| `src/features/branches/hooks/useBranches.ts` | Creado | Custom hook que encapsula lógica de CRUD de sedes; elimina duplicación de `useState`/`useEffect`/`useCallback` en componentes. |
| `src/features/branches/components/BranchesPage.tsx` | Reescrito | Usa `useBranches`; elimina `any[]`; tipos `BranchDTO` definidos localmente; lógica de negocio extraída al hook. |
| `src/features/branches/index.ts` | Actualizado | Exporta `useBranches` y `BranchDTO`. |

### 3.2 Mejoras arquitectónicas

- Separación clara de lógica de negocio (custom hooks) de componentes de presentación.
- Tipos DTOs en repositorios en lugar de `any`.
- ErrorBoundary para contener fallos de componentes sin romper toda la app.
- Clean Architecture respetada: Domain no importa de Infrastructure; Application define contratos; Infrastructure implementa repositorios.

### 3.3 Mejoras de TypeScript

- Eliminación de `any[]` en `SupabaseShowtimeRepository`.
- Tipos `ShowtimeRow`, `ShowtimeWithRelations` definidos explícitamente.
- Función `mapRowToDTO` para mapeo seguro de filas de base de datos a DTOs.
- Parámetros de entrada tipados con `CreateShowtimeInput` y `UpdateShowtimeInput`.
- `BranchDTO` definido para componentes de branches.

### 3.4 Mejoras React

- `useBranches` custom hook para lógica reutilizable.
- `useRef` para evitar recrear `SupabaseProfileRepository` en cada render de `AuthProvider`.
- Navegación en `useEffect` en lugar de durante el render.
- Todos los hooks se ejecutan incondicionalmente (sin retornos tempranos).

### 3.5 Mejoras de accesibilidad

- `ErrorBoundary` proporciona feedback visual claro con botón de recarga.
- Toasts y estados de error mantienen contraste adecuado.
- **Pendiente:** Agregar `aria-live` a toasts, `prefers-reduced-motion` en estilos, semántica HTML mejorada en modales.

### 3.6 Mejoras de rendimiento

- `useRef` en `AuthProvider` evita recrear `SupabaseProfileRepository` en cada render.
- **Pendiente:** Code splitting de rutas, consultas con campos específicos en lugar de `select('*')`, caché de TanStack Query.

### 3.7 Cambios de seguridad

- RLS de profiles corregido para evitar recursión infinita (`0004_fix_rls_recursion.sql`).
- `SUPABASE_SERVICE_ROLE_KEY` no expuesta en frontend.
- **Pendiente:** RLS con filtrado por sede, verificación criptográfica WebAuthn, eliminar `localStorage` para token de Supabase.

---

## 4. WebAuthn — Estado Real

### Implementación actual

| Componente | Archivo | Estado | Verificación criptográfica |
|------------|---------|--------|---------------------------|
| Registro Edge Function | `supabase/functions/webauthn-register/index.ts` | Implementado (básico) | ❌ No verifica attestation criptográficamente |
| Autenticación Edge Function | `supabase/functions/webauthn-authenticate/index.ts` | Implementado (básico) | ❌ No verifica assertion criptográficamente |
| Login biométrico | `src/features/authentication/components/BiometricLogin.tsx` | Implementado (UI) | ❌ No verifica firma del dispositivo |
| Configuración biométrica | `src/features/authentication/components/BiometricSettings.tsx` | Implementado (UI) | ❌ No verifica clave pública del dispositivo |
| Migración BD | `supabase/migrations/0003_webauthn_credentials.sql` | Implementada | ✅ Tablas y RLS correctos |

### Limitaciones para producción

1. **No hay verificación criptográfica**: Las Edge Functions reciben los datos del cliente pero no validan que la firma criptográfica coincida con la clave pública almacenada. Cualquier cliente podría enviar datos falsos y ser aceptado.
2. **No hay validación de origin/RP ID**: No se verifica que el origen de la solicitud coincida con el relying party esperado.
3. **No hay protección contra replay**: Los challenges se almacenan pero no se verifica que se usen una sola vez de forma criptográfica.
4. **No hay librería WebAuthn mantenida**: Se usaría una librería como `@webauthn/p521` o `simplewebauthn` para verificar firmas de forma segura.
5. **Vinculación con Supabase Auth débil**: La verificación biométrica no establece una sesión de Supabase Auth; solo retorna un `userId`.

### Qué falta para producción

- [ ] Instalar librería WebAuthn mantenida (ej. `@simplewebauthn/server` o `@webauthn/p521`)
- [ ] Implementar verificación de attestation en `webauthn-register`
- [ ] Implementar verificación de assertion en `webauthn-authenticate`
- [ ] Validar origin y RP ID en servidor
- [ ] Marcar challenges como usados tras verificación
- [ ] Vincular verificación biométrica con sesión de Supabase Auth (crear sesión o devolver token JWT válido)
- [ ] Pruebas de seguridad de extremo a extremo

---

## 5. Pruebas y Verificación

**Nota:** No se pudieron ejecutar las pruebas porque **Node.js, npm no están instalados** en el entorno de ejecución actual. Los siguientes comandos deben ejecutarse en la máquina de desarrollo una vez instalado Node.js.

| Comando | Resultado | Observaciones |
|---------|-----------|---------------|
| `npm install` | ⏳ Pendiente | Requiere Node.js y npm instalados |
| `npm run typecheck` | ⏳ Pendiente | Verifica `tsc --noEmit` con strict mode |
| `npm run lint` | ⏳ Pendiente | Ejecuta ESLint con reglas configuradas |
| `npm run test` | ⏳ Pendiente | Ejecuta Vitest con jsdom |
| `npm run test:e2e` | ⏳ Pendiente | Ejecuta Playwright (requiere navegadores instalados) |
| `npm run build` | ⏳ Pendiente | Ejecuta `tsc && vite build` |

### Pruebas existentes (escritas, no ejecutadas)

| Archivo | Tipo | Cobertura |
|---------|------|-----------|
| `src/test/domain.spec.ts` | Unitaria | Ticket, TicketSeat, Showtime, value objects, helpers de permisos |
| `src/test/env.spec.ts` | Unitaria | Carga y validación de variables de entorno |
| `src/test/errors.spec.ts` | Unitaria | Sistema de errores tipados (DomainError, ApplicationError) |
| `src/test/validators.spec.ts` | Unitaria | Esquemas Zod (login, register, ticketNumber, showtime) |
| `src/test/states.spec.tsx` | Componente | LoadingState, EmptyState, ErrorState, SuccessFeedback |
| `src/test/cinema-entities.spec.ts` | Unitaria | Branch, Room, Movie, Showtime entidades de dominio |
| `src/test/cinema-validators.spec.ts` | Unitaria | showtimeSchema y ticketNumberSchema |

---

## 6. Pendientes

### Críticos (antes de FASE 3)

1. Instalar Node.js, npm y git en la máquina de desarrollo.
2. Ejecutar `npx modern-web-guidance@latest install --telemetry=false`.
3. Ejecutar `npm install`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`.
4. Corregir verificación criptográfica de WebAuthn (instalar librería mantenida).
5. Corregir RLS para filtrar por sede (evitar acceso a datos de otras sedes).
6. Eliminar `localStorage.getItem('sb-access-token')` en componentes de autenticación biométrica.

### Altos

7. Eliminar `any[]` y `any` de repositorios restantes (`SupabaseBranchRepository`, `SupabaseRoomRepository`, `SupabaseMovieRepository`, `SupabaseTicketRepository`, `SupabaseProfileRepository`).
8. Crear custom hooks para rooms, movies, showtimes (similar a `useBranches`).
9. Mover lógica de negocio (cálculo de `end_time`, detección de conflictos) de componentes a domain/application.
10. Agregar `aria-live` a toasts y estados de error/vacío.
11. Agregar `prefers-reduced-motion` en estilos.
12. Reemplazar `confirm()` nativo por `ConfirmDialog` en BiometricSettings.

### Medios

13. Code splitting de rutas en `AppRouter.tsx`.
14. Consultas Supabase con campos específicos en lugar de `select('*')`.
15. Reemplazar SVG inline por componentes de lucide-react.
16. Agregar skeleton de carga en todos los componentes de listado.

---

## 7. Estado de CineControl

| Estado | ¿Listo? | Justificación |
|--------|---------|---------------|
| Pruebas locales | ❌ No | Requiere Node.js instalado para ejecutar `npm run dev` y verificar |
| Integración real con Supabase | ❌ No | Requiere credenciales de Supabase configuradas y migraciones ejecutadas |
| Pruebas E2E | ❌ No | Requiere Playwright instalado y navegadores descargados |
| Producción | ❌ No | WebAuthn sin verificación criptográfica, RLS sin filtrado por sede, pruebas no ejecutadas |

**Estado general:** La FASE 2.1 está completa en términos de documentación y modernización de código, pero **no está lista para producción** ni para pruebas de integración real hasta que se instale Node.js, se configuren credenciales de Supabase, y se corrijan los problemas de seguridad de WebAuthn y RLS.

---

## 8. Archivos Creados y Modificados en FASE 2.1

### Creados
- `docs/MODERN_WEB_GUIDANCE.md`
- `docs/CODE_STANDARDS.md`
- `docs/FASE_2_1_INFORME_FINAL.md`
- `src/features/branches/hooks/useBranches.ts`
- `src/shared/components/ui/error-boundary.tsx`

### Modificados
- `docs/IMPLEMENTATION_PLAN.md` (agregada FASE 2.1)
- `src/app/providers/AuthProvider.tsx` (modernizado)
- `src/features/authentication/components/LoginPage.tsx` (modernizado)
- `src/app/router/ProtectedRoute.tsx` (modernizado)
- `src/app/router/ConfigGuard.tsx` (modernizado)
- `src/main.tsx` (envuelto en ErrorBoundary)
- `src/shared/components/ui/index.ts` (exporta ErrorBoundary)
- `src/infrastructure/repositories/supabase/SupabaseShowtimeRepository.ts` (modernizado, sin `any`)
- `src/features/branches/components/BranchesPage.tsx` (modernizado, usa useBranches)
- `src/features/branches/index.ts` (actualizado)
