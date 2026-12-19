# CineControl — Guía de Desarrollo

## Cómo añadir una nueva funcionalidad

1. **Crear la carpeta del feature** bajo `src/features/<nombre>/`.
2. **Definir tipos** en `src/features/<nombre>/types.ts`.
3. **Definir validaciones Zod** en `src/features/<nombre>/validations.ts`.
4. **Crear componentes** en `src/features/<nombre>/components/`.
5. **Crear hooks** en `src/features/<nombre>/hooks/`.
6. **Exportar** desde `src/features/<nombre>/index.ts`.
7. **Agregar ruta** en `src/app/router/routes.tsx` si aplica.
8. **Agregar navegación** en `src/shared/components/layout/Sidebar.tsx` si aplica.

## Cómo añadir un nuevo caso de uso

1. Definir la interfaz del servicio en `src/application/interfaces/`.
2. Implementar el servicio en `src/application/services/` o usar un repositorio directamente.
3. Exponer desde `src/application/index.ts`.
4. Consumir desde el feature a través del servicio.

## Cómo añadir un nuevo proveedor de infraestructura

1. Definir la interfaz en `src/domain/interfaces/providers/`.
2. Implementar en `src/infrastructure/providers/`.
3. Registrar en `src/infrastructure/index.ts`.

## Flujo de trabajo por fase

Cada fase debe cumplir su Definición de Hecho (DoD) antes de avanzar:

1. `npm run build` pasa sin errores.
2. `npm run typecheck` pasa sin errores.
3. `npm run lint` no presenta errores.
4. `npm run test` pasa.
5. Documentación actualizada.
6. No hay errores críticos conocidos.

## Variables de entorno

| Variable | Descripción | Requerida |
|----------|-------------|-----------|
| `VITE_SUPABASE_URL` | URL del proyecto Supabase | Sí |
| `VITE_SUPABASE_ANON_KEY` | Clave anónima de Supabase | Sí |

## Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run lint` | Análisis estático con ESLint |
| `npm run typecheck` | Verificación de tipos TypeScript |
| `npm run test` | Pruebas unitarias con Vitest |
| `npm run test:e2e` | Pruebas end-to-end con Playwright |
| `npm run format` | Formateo con Prettier |

---
*Documento de la FASE 1.*