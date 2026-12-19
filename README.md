# CineControl

Sistema inteligente de control de taquilla, tickets y asistencia para salas de cine.

## Descripción

CineControl elimina el conteo manual de tickets físicos y la revisión individual de fotografías de tickets online, reemplazando ambos procesos por un flujo digital, auditable y seguro.

Soporta seis salas y dos modalidades de entrada:
- **Física (boletería):** tickets con número único impreso.
- **Online:** tickets con código QR opaco (identificador externo).

## Estado del proyecto

**FASE 0 — Auditoría y planificación:** ✅ Completada  
**FASE 1 — Fundamentos:** ✅ Completada  
**FASE 2 — Interfaz, autenticación y configuración del cine:** ✅ Completada  
**FASE 2.1 — Modernización, auditoría y Clean Code:** ✅ Completada  
**FASE 3 — Tickets e importación inteligente:** ⏳ Pendiente  
**FASE 4 — Control de acceso:** ⏳ Pendiente  
**FASE 5 — Dashboard y reportes:** ⏳ Pendiente  
**FASE 6 — Robustez y optimización:** ⏳ Pendiente

## Stack

- React 18 + TypeScript (strict)
- Vite
- Tailwind CSS + shadcn/ui
- React Router + TanStack Query
- React Hook Form + Zod
- Supabase + PostgreSQL
- Vitest + React Testing Library + Playwright

## Instalación

```bash
# 1. Instalar Node.js (LTS), npm y git si no están instalados
# 2. Entrar al proyecto
cd "C:\Users\Master Games\Desktop\Cine_Taquilla"

# 3. Instalar dependencias
npm install

# 4. Configurar variables de entorno
cp .env.example .env
# Editar .env con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY

# 5. Ejecutar migraciones en Supabase SQL Editor (en orden)
# - supabase/migrations/0001_initial_schema.sql
# - supabase/migrations/0002_rls_policies.sql
# - supabase/migrations/0003_webauthn_credentials.sql
# - supabase/migrations/0004_fix_rls_recursion.sql

# 6. (Opcional) Instalar Modern Web Guidance
npx modern-web-guidance@latest install --telemetry=false

# 7. Iniciar servidor de desarrollo
npm run dev

# 8. Verificar calidad
npm run typecheck
npm run lint
npm run test
npm run build
```

La aplicación estará disponible en `http://localhost:5173`.

## Documentación

- `docs/PROJECT_OVERVIEW.md` — Visión del negocio
- `docs/ARCHITECTURE.md` — Arquitectura de software
- `docs/DATABASE_DESIGN.md` — Diseño de base de datos
- `docs/BUSINESS_RULES.md` — Reglas de negocio
- `docs/IMPLEMENTATION_PLAN.md` — Plan de implementación
- `docs/ENVIRONMENT_SETUP.md` — Configuración del entorno
- `docs/CODING_STANDARDS.md` — Estándares de código
- `docs/DEVELOPMENT_GUIDE.md` — Guía de desarrollo
- `docs/MODERN_WEB_GUIDANCE.md` — Modern Web Guidance
- `docs/FASE_2_1_INFORME_FINAL.md` — Informe de la FASE 2.1

## Reglas de negocio clave

1. Venta ≠ asistencia. Un ticket registrado no implica ingreso.
2. Las compras futuras no se contabilizan como asistencia del día actual.
3. Control por asientos, no por comprobantes.
4. Detección de duplicados con restricciones de unicidad en PostgreSQL.
5. Diferenciación física vs online en todos los reportes.
6. No Optimistic UI en operaciones críticas sin confirmación del servidor.

## Limitaciones conocidas

- **WebAuthn:** La verificación criptográfica de firmas no está implementada. Requiere una librería mantenida (ej. `@simplewebauthn/server`).
- **RLS:** Las políticas no filtran por sede; un operador puede ver datos de todas las sedes.
- **Entorno de desarrollo:** Node.js, npm y git deben estar instalados para ejecutar el proyecto.

---
CineControl v1.0.0 — FASE 2.1 Completada