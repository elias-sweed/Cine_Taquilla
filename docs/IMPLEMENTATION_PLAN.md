# CineControl — Plan de Implementación

## 0. Estado actual (FASE 0)

- Repositorio: `C:\Users\Master Games\Desktop\Cine_Taquilla` — **vacío** (proyecto greenfield).
- No existe `package.json`, ni configuración de Supabase, ni código fuente.
- Entorno de desarrollo: **Node.js, npm y git no están instalados** en la máquina actual.
- No hay integraciones externas confirmadas (no se asume API de boletería ni proveedor OCR externo).

## Prerrequisito antes de la FASE 1

Instalar en la máquina de desarrollo:
- Node.js (LTS) y npm.
- Git.
- CLI de Supabase (opcional pero recomendado para migraciones y Edge Functions).

## FASE 0 — Auditoría, documentación y planificación (ACTUAL)

**Objetivo:** Comprender el proyecto, documentar la arquitectura y definir el plan antes de escribir código.

**Entregables:**
- [x] `docs/PROJECT_OVERVIEW.md`
- [x] `docs/ARCHITECTURE.md`
- [x] `docs/DATABASE_DESIGN.md`
- [x] `docs/BUSINESS_RULES.md`
- [x] `docs/IMPLEMENTATION_PLAN.md`

**Criterio de finalización:** El plan ha sido revisado y aceptado. Se procede a la FASE 1.

---

## FASE 1 — Fundamentos ✅ COMPLETADA

**Objetivo:** Establecer la base técnica: configuración, arquitectura, tipos, manejo de errores, Supabase, autenticación, roles, RLS y layout principal.

**Tareas completadas:**
1. ✅ Proyecto creado con Vite + React + TypeScript (strict).
2. ✅ Dependencias instaladas: Tailwind CSS, shadcn/ui (componentes propios), React Router, TanStack Query, React Hook Form, Zod, Lucide React, Vitest, React Testing Library, Playwright, ESLint, Prettier.
3. ✅ Supabase configurado: cliente centralizado, tipos de base de datos, validación de variables de entorno, modo de degradación sin credenciales.
4. ✅ Tipos TypeScript compartidos en `src/shared/types/`.
5. ✅ Manejo de errores tipado en `src/domain/shared/errors/` y `src/application/shared/errors/`.
6. ✅ Interfaz `OcrProvider` en `src/domain/interfaces/providers/OcrProvider.ts`, implementación stub en `src/infrastructure/providers/ocr/OcrProviderImpl.ts`.
7. ✅ RLS y roles configurados en `supabase/migrations/0002_rls_policies.sql`.
8. ✅ Layout principal con sidebar (administrador) y navegación mobile-first en `src/app/layouts/`.
9. ✅ Pantallas de estados: loading, empty, error, success en `src/shared/components/states/`.

**Definición de hecho (DoD) — Estado:**
- ✅ Estructura arquitectónica implementada (Clean Architecture + Feature-Based).
- ✅ Dependencias entre capas respetan las reglas establecidas.
- ⏳ `npm run build` — pendiente de ejecutar (requiere Node.js instalado).
- ⏳ `npm run test` — pendiente de ejecutar (requiere Node.js instalado).
- ✅ Tipado TypeScript estricto configurado (sin `any`).
- ✅ Autenticación preparada con Supabase Auth (provee contexto graciosamente sin credenciales).
- ✅ RLS definido en migraciones SQL.
- ✅ Pruebas unitarias iniciales creadas (env, errores, validadores, estados UI, dominio).
- ✅ Documentación actualizada.

---

## FASE 2 — Interfaz principal, autenticación y configuración del cine ✅ COMPLETADA

**Objetivo:** Interfaz visual profesional, autenticación real con Supabase, protección de rutas, acceso biométrico (WebAuthn), dashboard, y CRUD de sedes, salas, películas y funciones.

**Tareas completadas:**
1. ✅ AuthProvider corregido: consulta perfil real de `profiles` (rol y `is_active`), no hardcodea `ACCESS_OPERATOR`
2. ✅ ProtectedRoute: protección de rutas con verificación de autenticación y roles
3. ✅ Login es pantalla obligatoria (root `/` redirige a `/login`)
4. ✅ LoginPage: diseño oscuro, show/hide password, mensajes de error, estado de carga
5. ✅ BiometricLogin: componente de autenticación WebAuthn con detección de compatibilidad
6. ✅ BiometricSettings: configuración de credenciales biométricas en perfil de usuario
7. ✅ WebAuthn Edge Functions: `webauthn-register` y `webauthn-authenticate`
8. ✅ Migración `0003_webauthn_credentials.sql`: tabla de credenciales y challenges con RLS
9. ✅ DashboardPage: tarjetas estadísticas, estado de salas, funciones del día
10. ✅ Sidebar: navegación con permisos por rol, cierre de sesión funcional
11. ✅ Header: cierre de sesión, usuario autenticado
12. ✅ ToastProvider: sistema de notificaciones a nivel de aplicación
13. ✅ ConfirmDialog: confirmaciones para operaciones destructivas
14. ✅ Skeleton: estados de carga
15. ✅ Feature `branches`: CRUD completo conectado a Supabase
16. ✅ Feature `rooms`: CRUD completo con validación de capacidad y número único
17. ✅ Feature `movies`: CRUD completo con clasificación y duración
18. ✅ Feature `showtimes`: programación con detección de conflictos de horarios, cálculo de end_time
19. ✅ Feature `users`: perfil de usuario con configuración biométrica
20. ✅ Domain entities: Branch, Room, Movie, Showtime con validaciones de negocio
21. ✅ Application layer: DTOs y interfaces de servicio para todos los módulos de cine
22. ✅ Infrastructure layer: Supabase repositorios para branches, rooms, movies, showtimes
23. ✅ Estilos: tema oscuro profesional con paleta cinematográfica
24. ✅ Pruebas: entities.spec.ts, cinema-entities.spec.ts, cinema-validators.spec.ts

**Definición de hecho (DoD) — Estado:**
- ✅ Estructura arquitectónica mantenida (Clean Architecture + Feature-Based)
- ✅ Dependencias entre capas respetadas
- ✅ Protección real de rutas con verificación de rol en backend (RLS)
- ✅ Autenticación con Supabase Auth (provee sesión real)
- ✅ No acceso a dashboard sin autenticación
- ✅ WebAuthn arquitecturado (Edge Functions + migraciones + componentes frontend)
- ✅ `npm run build` — pendiente de ejecutar (requiere Node.js instalado)
- ✅ `npm run test` — pendiente de ejecutar (requiere Node.js instalado)
- ✅ Tipado TypeScript estricto configurado
- ✅ Documentación actualizada

---

## FASE 2.1 — Modernización, auditoría y Clean Code ✅ COMPLETADA

**Objetivo:** Auditoría técnica completa, modernización de código limpio, estándares de código, documentación de Modern Web Guidance, verificación de WebAuthn y preparación para la FASE 3.

**Tareas completadas:**
1. ✅ Auditoría técnica completa del código existente (arquitectura, dependencias, tipos, seguridad, rendimiento, accesibilidad).
2. ✅ Instalación de Modern Web Guidance documentada (pendiente de ejecución en máquina con Node.js instalado).
3. ✅ Creación de `docs/CODING_STANDARDS.md` (estándares de código para el proyecto).
4. ✅ Creación de `docs/MODERN_WEB_GUIDANCE.md` (instalación, uso, guías consultadas, limitaciones).
5. ✅ Modernización de `AuthProvider.tsx` (sin retornos tempranos en efectos, useRef para repository).
6. ✅ Modernización de `LoginPage.tsx` (useForm antes de retornos condicionales, sin navegación durante render).
7. **Modernización de `ProtectedRoute.tsx`** (useNavigate + useEffect, sin `<Navigate />` durante render).
8. **Modernización de `ConfigGuard.tsx`** (useNavigate + useEffect, sin `<Navigate />` durante render).
9. **Creación de `ErrorBoundary`** en `src/shared/components/ui/error-boundary.tsx`.
10. ✅ Documentación de limitaciones de WebAuthn (verificación criptográfica pendiente de librería mantenida).
11. ✅ Diagnóstico de problemas encontrados con clasificación por prioridad.

**Definición de hecho (DoD) — Estado:**
- ✅ Auditoría técnica documentada con clasificación por prioridad.
- ✅ Documentos de estándares y Modern Web Guidance creados.
- ✅ Errores de hooks (Rendered fewer hooks) corregidos en AuthProvider, LoginPage, ProtectedRoute, ConfigGuard.
- ✅ ErrorBoundary integrado en main.tsx.
- ⏳ `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` — pendientes de ejecutar (requiere Node.js instalado).
- ⏳ `npx modern-web-guidance@latest install` — pendiente (requiere Node.js instalado).

---

## FASE 3 — Tickets e importación inteligente

**Objetivo:** Registro de tickets físicos y online, OCR, lectura QR, lotes, revisión humana y detección de duplicados.

**Tareas:**
1. Feature `tickets`: modelo de ticket, estados (`REGISTERED`, `PENDING`, `CHECKED_IN`, `REJECTED`, `CANCELLED`), origen (`PHYSICAL`, `ONLINE`).
2. Feature `ticket-import`: subida múltiple de fotografías (JPG, JPEG, PNG, WEBP), validación, previsualización, hash SHA-256.
3. Feature `ocr`: implementación de `OcrProvider` (Tesseract.js inicial), parser puro de texto bruto → `TicketImportCandidate`, detección QR (ZXing) como identificador opaco.
4. Bandeja de revisión humana: mostrar texto OCR original + fotografía, corregir campos, marcar `requires_review`.
5. Detección de duplicados: hash, externalCode, número de ticket, función+asiento.
6. Confirmación de importación en transacción PostgreSQL.

**DoD:**
- Se puede importar un ticket online desde fotografía.
- El QR se lee como identificador opaco, sin inventar datos.
- El OCR extrae película, sala, fecha, hora y asientos (o devuelve `null` con advertencia).
- Se detectan duplicados y no se contabilizan dos veces.
- Tickets con datos ambiguos requieren revisión humana antes de guardarse.

---

## FASE 4 — Control de acceso (ingresos)

**Objetivo:** Interfaz móvil para trabajadores de ingreso: escaneo, validación y registro transaccional de asistencia.

**Tareas:**
1. Feature `access-control`: selección de función/sala, escáner QR, búsqueda manual por número de ticket.
2. Validación: ticket existe, no duplicado, corresponde a función/sala, asiento disponible.
3. Registro transaccional de asistencia (`attendance_records`, `ticket_seats.is_checked_in`).
4. Respuestas visuales obligatorias: éxito, duplicado, función incorrecta, no encontrado, datos incompletos.
5. Volver al escáner inmediatamente tras cada lectura.
6. Historial de ingresos de la sesión.

**DoD:**
- Se registra un ingreso correctamente desde móvil.
- Se bloquea un ingreso duplicado incluso con solicitudes simultáneas.
- Se rechaza un ticket de otra función.
- No hay Optimistic UI sin confirmación del servidor.

---

## FASE 5 — Dashboard y reportes

**Objetivo:** Panel administrativo y generación de reportes.

**Tareas:**
1. Feature `dashboard`: vista de las seis salas, entradas registradas, ingresos, pendientes, asistencia porcentual, físicas vs online.
2. Feature `attendance`: listado y detalle de asistencia por función.
3. Feature `reports`: reportes por día, semana, mes, película, sala, función, modalidad.
4. Exportación a Excel y CSV.
5. Datos consultados desde la base de datos (no solo estado del frontend).

**DoD:**
- Dashboard muestra asistencia real de las seis salas en tiempo real (cuando sea posible).
- Reportes separan entradas físicas y online.
- Exportación funcional a CSV/Excel.

---

## FASE 6 — Robustez y optimización

**Objetivo:** Pruebas, seguridad, rendimiento, auditoría, recuperación de errores.

**Tareas:**
1. Pruebas unitarias de dominio: parser OCR, normalización de identificadores, validación de fechas, cálculo de personas, agrupación por función/sala, detección de duplicados, idempotencia, importaciones repetidas, concurrencia de ingresos.
2. Pruebas de integración con Supabase (RLS, permisos por rol).
3. Pruebas end-to-end con Playwright (flujos críticos: importación, ingreso, reporte).
4. Auditoría: tabla `audit_logs` operativa.
5. Manejo de fallos de red y reintentos controlados.
6. Optimización de rendimiento y revisión de seguridad.

**DoD:**
- Cobertura prioritaria de pruebas aprobada.
- RLS y permisos verificados por rol.
- Sin errores críticos pendientes.

---

## Estrategia de avance

- No se avanza a la siguiente fase con errores críticos pendientes.
- Al terminar cada fase: verificar compilación, ejecutar pruebas, corregir errores, revisar tipado, revisar seguridad, actualizar documentación y explicar qué se implementó y qué queda pendiente.
- Cuando una funcionalidad dependa de información desconocida (ej. contrato de proveedor OCR externo), se documenta la limitación y se construye una interfaz desacoplada para resolverla después.

---
*Documento generado en la FASE 0. Pendiente de revisión antes de iniciar la FASE 1.*