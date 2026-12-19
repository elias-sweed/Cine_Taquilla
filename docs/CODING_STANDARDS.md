# CineControl — Estándares de Código

## Principios generales

- **Clean Architecture:** Domain → Application → Infrastructure ← Presentation
- **SOLID:** Responsabilidad única, abierto/cerrado, sustitución de Liskov, segregación de interfaces, inversión de dependencias.
- **Simplicidad:** Código explícito, funciones pequeñas, sin abstracciones prematuras.
- **Inmutabilidad:** No mutar arrays u objetos originales.
- **Funciones puras:** La lógica de dominio debe ser pura y determinista.
- **Programación defensiva:** Validar entradas, guard clauses, early returns.
- **Idempotencia:** Operaciones críticas seguras ante repetición.
- **Tolerancia a fallos:** Manejo explícito de errores, degradación gradual.

## Capas y responsabilidades

| Capa | Carpeta | Puede importar de | No puede importar de |
|------|---------|-------------------|----------------------|
| Domain | `src/domain/` | Ninguna (autosuficiente) | Application, Infrastructure, Presentation |
| Application | `src/application/` | Domain | Infrastructure, Presentation |
| Infrastructure | `src/infrastructure/` | Domain, Application | Presentation |
| Presentation | `src/features/`, `src/app/`, `src/shared/` | Application, Domain | Infrastructure (directamente) |

## Reglas de importación

- Usar aliases de TypeScript: `@`, `@app`, `@domain`, `@application`, `@infrastructure`, `@features`, `@shared`.
- Nunca importar de `@infrastructure/*` desde componentes de `src/features/`.
- Los componentes React solo importan de `@shared/*`, `@app/*`, `@features/*` y `@application/*`.

## Convenciones de nombres

- Archivos: `kebab-case.ts` o `kebab-case.tsx`.
- Componentes: `PascalCase` (ej. `LoginPage.tsx`).
- Funciones y variables: `camelCase`.
- Clases e interfaces: `PascalCase`.
- Constantes: `UPPER_SNAKE_CASE`.
- Tipos: `PascalCase`.

## Prohibido

- `any` como tipo (usar `unknown` o tipos específicos).
- Bloques `try/catch` vacíos.
- Optimistic UI en operaciones críticas sin confirmación del servidor.
- Datos simulados como si fueran reales.
- Archivos de cientos de líneas sin justificación.
- Lógica de negocio dentro de componentes React.

## Errores

- Todos los errores deben extender `DomainError` o `ApplicationError`.
- Los errores técnicos se registran para depuración; el usuario recibe mensajes comprensibles.
- Nunca capturar errores para ocultarlos silenciosamente.

## Pruebas

- Funciones de dominio: pruebas unitarias independientes de Supabase y React.
- Componentes: pruebas con React Testing Library.
- Flujos críticos: pruebas end-to-end con Playwright.
- Nombres de archivos de prueba: `*.spec.ts` o `*.spec.tsx`.

---
*Documento de la FASE 1.*