# CineControl

Sistema inteligente de control de taquilla, tickets y asistencia para salas de cine.

## Descripción

CineControl elimina el conteo manual de tickets físicos y la revisión individual de fotografías de tickets online, reemplazando ambos procesos por un flujo digital, auditable y seguro.

Soporta seis salas y dos modalidades de entrada:
- **Física (boletería):** tickets con número único impreso.
- **Online:** tickets con código QR opaco (identificador externo).

## Estado del proyecto

**FASE 1 — Fundamentos** ✅ Completada

Arquitectura limpia establecida, configuración de Supabase preparada, sistema de autenticación listo, componentes de interfaz base y pruebas iniciales configuradas.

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
npm install
cp .env.example .env
# Editar .env con credenciales de Supabase
npm run dev
```

## Documentación

- `docs/PROJECT_OVERVIEW.md` — Visión del negocio
- `docs/ARCHITECTURE.md` — Arquitectura de software
- `docs/DATABASE_DESIGN.md` — Diseño de base de datos
- `docs/BUSINESS_RULES.md` — Reglas de negocio
- `docs/IMPLEMENTATION_PLAN.md` — Plan de implementación
- `docs/ENVIRONMENT_SETUP.md` — Configuración del entorno
- `docs/CODING_STANDARDS.md` — Estándares de código
- `docs/DEVELOPMENT_GUIDE.md` — Guía de desarrollo

## Reglas de negocio clave

1. Venta ≠ asistencia. Un ticket registrado no implica ingreso.
2. Las compras futuras no se contabilizan como asistencia del día actual.
3. Control por asientos, no por comprobantes.
4. Detección de duplicados con restricciones de unicidad en PostgreSQL.
5. Diferenciación física vs online en todos los reportes.
6. No Optimistic UI en operaciones críticas sin confirmación del servidor.

---
CineControl v1.0.0 — FASE 1