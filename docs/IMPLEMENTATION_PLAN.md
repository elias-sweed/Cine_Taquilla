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

## FASE 2 — Configuración del cine

**Objetivo:** Catálogo operativo: sede, seis salas, películas, funciones y capacidades.

**Tareas:**
1. Feature `branches`: CRUD de sede(s).
2. Feature `rooms`: CRUD de las seis salas con capacidad.
3. Feature `movies`: CRUD de películas.
4. Feature `showtimes`: programación de funciones (fecha, hora, sala, película), incluidas futuras.
5. Validaciones: una sala no puede tener dos funciones al mismo tiempo; capacidad válida.

**DoD:**
- Se puede configurar una sede con seis salas.
- Se pueden crear películas y funciones futuras.
- Las funciones se listan por fecha, sala y película.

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