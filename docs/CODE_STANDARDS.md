# CineControl — Estándares de Código (CODE_STANDARDS.md)

Este documento define las convenciones y estándares que el proyecto CineControl utilizará en adelante. Complementa la arquitectura Clean Architecture y Bulletproof React ya establecida.

---

## 1. TypeScript estricto

### 1.1 Tipos prohibidos
- **`any`**: Prohibido indiscriminadamente. Usar `unknown` cuando el tipo sea desconocido y aplicar narrowing explícito.
- **`as` (type assertions)**: Evitar conversiones inseguras. Usar type guards o validación con Zod en su lugar.
- **Tipos débiles**: Evitar `Object`, `{}`, o tipos sin propiedades definidas.

### 1.2 Tipos recomendados
- Uniones discriminadas para estados y resultados (ej. `Result<T, E>`).
- Tipos de retorno claros en todas las funciones públicas.
- Tipos derivados de schemas Zod con `z.infer<typeof schema>` en lugar de duplicar definiciones.
- Interfaces para contratos de capa (repositorios, servicios, proveedores).

### 1.3 Ejemplo correcto
```typescript
// Mal
const data: any = response.data;

// Bien
type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };
const result: ApiResult<User> = validate(response.data);
```

---

## 2. Funciones

### 2.1 Principios
- Una responsabilidad principal por función.
- Guard clauses y early returns en lugar de anidamiento profundo.
- Parámetros limitados (máximo 3-4; usar objetos de configuración si se excede).
- Separar lógica pura de efectos secundarios.
- Funciones deterministas siempre que sea posible.
- Inmutabilidad: no mutar arrays u objetos originales.
- Idempotencia en operaciones críticas (registro de ingreso, importación de tickets).

### 2.2 Ejemplo
```typescript
// Mal: anidamiento, mutación, múltiples responsabilidades
function process(tickets: Ticket[]) {
  for (let i = 0; i < tickets.length; i++) {
    if (tickets[i].status === 'PENDING') {
      tickets[i].status = 'CHECKED_IN';
      tickets[i].checkedInAt = new Date();
    }
  }
}

// Bien
type CheckInResult = { ok: true; ticket: Ticket } | { ok: false; reason: string };

function checkIn(ticket: Ticket, userId: string): CheckInResult {
  if (ticket.status !== 'PENDING') {
    return { ok: false, reason: 'Ticket no está pendiente' };
  }
  return {
    ok: true,
    ticket: { ...ticket, status: 'CHECKED_IN', checkedInAt: new Date(), checkedInBy: userId },
  };
}
```

---

## 3. React moderno

### 3.1 Componentes
- Un archivo por componente, máximo 200 líneas.
- Separar componentes de presentación (UI pura) de componentes de lógica (datos).
- Custom hooks para lógica reutilizable.
- No usar `useEffect` para calcular valores derivados.
- No usar `useMemo`/`useCallback` sin justificación medible.
- No duplicar estado (derivar de props o contexto cuando sea posible).

### 3.2 Hooks
- Personalizados en `src/features/<feature>/hooks/` o `src/shared/hooks/`.
- Nombre con prefijo `use`.
- Todas las dependencias declaradas en el array de dependencias.
- Limpieza de suscripciones y temporizadores en el return del efecto.

### 3.3 Estados
- Un estado por preocupación (no objetos monolíticos si pueden separarse).
- `useReducer` para lógica de estado compleja con múltiples transiciones.
- Evitar estados que pueden derivarse de otros estados o props.

### 3.4 Renderizado
- Memoización solo cuando haya evidencia de renderizados innecesarios (`React.memo`, `useMemo`).
- Estructurar componentes para minimizar re-renders (sub-componentes para partes que cambian independientemente).

---

## 4. Clean Architecture

### 4.1 Dirección de dependencias
```
Presentation → Application → Domain ← Infrastructure
```

- **Domain**: No importa de React, Supabase, OCR, ni librerías de interfaz. Solo tipos puras y reglas de negocio.
- **Application**: Importa de Domain. Define casos de uso y DTOs. No importa de Infrastructure directamente (usa interfaces).
- **Infrastructure**: Importa de Domain y Application. Implementa repositorios, proveedores, clientes Supabase.
- **Presentation**: Importa de Application y Domain. Componentes React, rutas, layouts. No importa de Infrastructure directamente.

### 4.2 Capas y responsabilidades

| Capa | Carpeta | Puede importar de | No puede importar de |
|------|---------|-------------------|----------------------|
| Domain | `src/domain/` | Ninguna | Application, Infrastructure, Presentation |
| Application | `src/application/` | Domain | Infrastructure, Presentation |
| Infrastructure | `src/infrastructure/` | Domain, Application | Presentation |
| Presentation | `src/features/`, `src/app/`, `src/shared/` | Application, Domain | Infrastructure (directamente) |

### 4.3 Reglas
- Los componentes React no contienen lógica de negocio.
- Los componentes no hacen consultas Supabase directamente (usar servicios/repositorios).
- Los repositorios implementan contratos definidos en Domain.
- No crear abstracciones innecesarias ("no abstraer sin necesidad real").

---

## 5. Manejo de errores

### 5.1 Jerarquía de errores
```
Error
├── DomainError (reglas de negocio)
│   ├── TicketNotFoundError
│   ├── DuplicateTicketError
│   ├── InvalidTicketStateError
│   ├── InvalidShowtimeError
│   ├── SeatAlreadyUsedError
│   └── BusinessRuleViolationError
└── ApplicationError (casos de uso)
    └── UseCaseNotImplementedError
```

### 5.2 Reglas
- Todos los errores de dominio extienden `DomainError`.
- Todos los errores de aplicación extienden `ApplicationError`.
- Los errores técnicos se registran para depuración; el usuario recibe mensajes comprensibles.
- No capturar errores para ocultarlos silenciosamente (no bloques try/catch vacíos).
- Diferenciar errores de validación, autenticación, autorización y red.
- Timeouts y cancelación donde corresponda.
- Reintentos únicamente en operaciones seguras e idempotentes.

---

## 6. Seguridad

### 6.1 Supabase Auth
- Autenticación exclusivamente mediante Supabase Auth.
- No registro público de usuarios (admin crea usuarios en Supabase Dashboard).
- Verificar `is_active` en profiles tras autenticación.
- No confiar exclusivamente en validaciones de frontend; validar en backend mediante RLS.

### 6.2 Row Level Security (RLS)
- RLS habilitado en todas las tablas sensibles.
- Políticas por rol: ADMIN, SUPERVISOR, TICKET_OPERATOR, ACCESS_OPERATOR.
- Las políticas no deben consultar la misma tabla a la que pertenecen (evitar recursión infinita).
- Validar permisos en backend, no solo en frontend.

### 6.3 Variables de entorno
- `SUPABASE_SERVICE_ROLE_KEY` nunca se incluye en el cliente ni en variables `VITE_`.
- Solo `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en el frontend.

### 6.4 WebAuthn / Passkeys
- Nunca almacenar huellas, plantillas ni datos biométricos.
- Almacenar únicamente credenciales públicas y metadatos necesarios.
- Validar challenges, firmas, origen y relying party.
- Prevenir replay attacks (challenge de un solo uso con expiración).
- Implementar revocación de credenciales.
- WebAuthn es opcional; siempre existirá alternativa de correo y contraseña.
- No generar sesiones mediante tokens inventados.

---

## 7. CSS y estilos

### 7.1 Tailwind CSS
- Usar clases utilitarias de Tailwind en lugar de CSS en línea o archivos CSS por componente.
- Colores definidos en `tailwind.config.js` bajo el namespace `cinema`.
- No usar valores mágicos (hardcoded) para espaciado, colores o tipografía.
- Responsive mobile-first.
- Respetar `prefers-reduced-motion` para animaciones.

### 7.2 Convenciones de clases
- Clases de utilidad de Tailwind ordenadas lógicamente (layout → spacing → tipografía → color).
- Clases personalizadas en `src/styles/globals.css` solo cuando Tailwind no sea suficiente.
- No usar `!important` salvo excepciones documentadas.

---

## 8. Accesibilidad (a11y)

### 8.1 Requisitos obligatorios
- Semántica HTML correcta (`<button>`, `<a>`, `<form>`, `<label>`, `<fieldset>`, etc.).
- Contraste de color mínimo WCAG AA (4.5:1 para texto normal, 3:1 para texto grande).
- Focus visible en todos los elementos interactivos.
- Etiquetas asociadas a controles de formulario (`<label for="...">` o `aria-label`).
- Navegación por teclado funcional en todos los componentes.
- Estados de carga, vacío, error y éxito anunciados a lectores de pantalla (`aria-live` o `role="status"`).

### 8.2 Componentes modales y diálogos
- Enfoque de teclado atrapado dentro del modal cuando está abierto.
- Cierre con tecla `Escape`.
- Retorno de enfoque al elemento activador al cerrar.
- `aria-modal="true"` y `role="dialog"` en modales.

---

## 9. Pruebas

### 9.1 Tipos de pruebas
- **Unitarias**: Funciones de dominio, validadores Zod, utilidades compartidas (Vitest).
- **Componentes**: Renderizado, interacción, estados (React Testing Library).
- **End-to-end**: Flujos críticos (login, CRUD, importación, reporte) (Playwright).

### 9.2 Nombres de archivos
- `*.spec.ts` o `*.spec.tsx` para pruebas de Vitest.
- `tests/e2e/*.spec.ts` para Playwright.

### 9.3 Cobertura prioritaria
1. Parsing de OCR.
2. Normalización de identificadores.
3. Validación de fechas.
4. Cálculo de cantidad de personas.
5. Agrupación por función y sala.
6. Detección de duplicados.
7. Registro de asistencia.
8. Idempotencia.
9. Control de permisos.
10. Importaciones repetidas.
11. Concurrencia de ingresos.

---

## 10. Rendimiento

### 10.1 Reglas
- No optimizar prematuramente. Medir antes de realizar cambios importantes.
- Code splitting manual en rutas principales.
- Lazy loading de componentes pesados.
- Consultas Supabase con selección de campos específicos (no `select('*')` cuando no es necesario).
- Caché de TanStack Query con `staleTime` apropiado.
- No introducir dependencias pesadas para problemas que el navegador puede resolver.

### 10.2 Bundle
- Revisar tamaño del bundle antes y después de agregar dependencias.
- Evitar duplicación de librerías con funcionalidades superpuestas.

---

## 11. Convenciones de nombres

| Elemento | Convención | Ejemplo |
|----------|------------|---------|
| Archivos | `kebab-case` | `login-page.tsx`, `supabase-client.ts` |
| Componentes | `PascalCase` | `LoginPage.tsx`, `StatCard.tsx` |
| Funciones/variables | `camelCase` | `loadBranches`, `isSupabaseConfigured` |
| Clases e interfaces | `PascalCase` | `Ticket`, `SupabaseTicketRepository` |
| Constantes | `UPPER_SNAKE_CASE` | `TICKET_STATUSES`, `USER_ROLES` |
| Tipos | `PascalCase` | `TicketStatus`, `UserSession` |
| Archivos de prueba | `*.spec.ts` / `*.spec.tsx` | `domain.spec.ts`, `login-page.spec.tsx` |

---

## 12. Alias de importación

```typescript
// Correcto
import { Button } from '@/shared/components/ui/button';
import { Ticket } from '@/domain/entities/Ticket';
import { SupabaseTicketRepository } from '@/infrastructure/repositories/supabase/SupabaseTicketRepository';

// Prohibido: rutas relativas profundas
import { Ticket } from '../../../domain/entities/Ticket';
```

Alias configurados en `tsconfig.json` y `vite.config.ts`:
- `@/*` → `src/*`
- `@app/*` → `src/app/*`
- `@domain/*` → `src/domain/*`
- `@application/*` → `src/application/*`
- `@infrastructure/*` → `src/infrastructure/*`
- `@features/*` → `src/features/*`
- `@shared/*` → `src/shared/*`

---

## 13. Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Servidor de desarrollo (Vite) |
| `npm run build` | Build de producción (`tsc && vite build`) |
| `npm run lint` | Análisis estático con ESLint |
| `npm run typecheck` | Verificación de tipos TypeScript (`tsc --noEmit`) |
| `npm run test` | Pruebas unitarias con Vitest |
| `npm run test:e2e` | Pruebas end-to-end con Playwright |
| `npm run format` | Formateo con Prettier |
| `npm run format:check` | Verificar formato con Prettier |

---

## 14. Prohibido

- `any` como tipo (usar `unknown` o tipos específicos).
- Bloques `try/catch` vacíos.
- Optimistic UI en operaciones críticas sin confirmación del servidor.
- Datos simulados como si fueran información real.
- Archivos de cientos de líneas sin justificación.
- Lógica de negocio dentro de componentes React.
- `SUPABASE_SERVICE_ROLE_KEY` en el frontend.
- Ignorar errores de TypeScript o desactivar reglas de ESLint para compilar.
- Datos operativos inventados en pruebas o documentación.
