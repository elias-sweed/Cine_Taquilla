# CineControl — Arquitectura de Software

## 1. Modelo de capas (Clean Architecture)

El código se organiza en cuatro capas con dependencia unidireccional hacia adentro:

```
Presentation  →  Application  →  Domain  ←  Infrastructure
```

- **Domain**: entidades, reglas de negocio, valores, excepciones de dominio, interfaces de repositorio. No depende de React, Supabase, OCR ni de ningún framework.
- **Application**: casos de uso, servicios de aplicación, DTOs, validaciones de casos de uso. Orquesta el domain y llama a infraestructura a través de interfaces.
- **Infrastructure**: implementaciones concretas (repositorios Supabase, proveedores OCR, lectores QR, almacenamiento de archivos, adaptadores de autenticación).
- **Presentation**: componentes React, hooks, rutas, formularios, validaciones Zod, estado de UI. Depende de Application.

Regla: ninguna capa externa importa directamente a una capa interna más allá de su interfaz inmediata.

## 2. Estructura por funcionalidades (Bulletproof React)

```
src/
├── app/                 # Configuración global (providers, router, layouts, config)
├── features/            # Módulos por funcionalidad (cada uno autosuficiente)
│   ├── authentication/
│   ├── dashboard/
│   ├── movies/
│   ├── rooms/
│   ├── showtimes/
│   ├── tickets/
│   ├── ticket-import/
│   ├── ocr/
│   ├── access-control/
│   ├── attendance/
│   ├── reports/
│   └── users/
├── shared/              # Código compartido transversal (componentes, hooks, lib, tipos, utilidades, constantes, errores)
├── infrastructure/      # Adaptadores de infraestructura (supabase, repositories, storage, providers)
└── styles/              # Estilos globales y de Tailwind
```

Cada `feature/` contiene exclusivamente lo necesario para su responsabilidad: componentes, hooks, servicios, tipos, validaciones y lógica de presentación. No hay un único archivo de servicios para toda la aplicación.

## 3. Arquitectura del OCR (desacoplada del proveedor)

La lectura de OCR está aislada detrás de una interfaz `OcrProvider` para permitir cambiar de proveedor sin tocar la lógica de negocio.

```
domain/
  interfaces/
    ocr-provider.ts        # OcrProvider (extraerTexto(imagen): Promise<OcrResult>)
  value-objects/
    ocr-result.ts          # Texto bruto, confianza, proveedor, metadatos
application/
  services/
    ticket-parser.service.ts   # Transforma texto bruto → TicketImportCandidate (puro, independiente del proveedor)
infrastructure/
  providers/
    tesseract-ocr.provider.ts  # Implementación con Tesseract.js
    external-ocr.provider.ts   # Implementación con proveedor externo (pendiente de contrato)
```

- **QR y OCR son procesos distintos y separados.** El QR devuelve un identificador opaco; el OCR extrae datos impresos. Nunca se confunden.
- El parser de OCR es una función pura: mismo texto de entrada → mismo `TicketImportCandidate` de salida. No inventa valores; campos ausentes son `null` con advertencias.

## 4. Flujo de datos: importación de ticket

```
Usuario selecciona fotos
        ↓
Validación de formato/tamaño (frontend)
        ↓
Previsualización + hash SHA-256 (deduplicación de archivo)
        ↓
Lectura QR (ZXing) → externalCode opaco
        ↓
OCR (OcrProvider) → texto bruto
        ↓
Parser (puro) → TicketImportCandidate + warnings
        ↓
Validación de negocio (Application)
        ↓
Detección de duplicados (hash, externalCode, número de ticket, función+asiento)
        ↓
Bandeja de revisión humana (corrección de campos)
        ↓
Confirmación → transacción PostgreSQL → registro de tickets + asientos
```

## 5. Flujo de datos: control de ingreso

```
Trabajador selecciona función/sala
        ↓
Abre escáner (móvil)
        ↓
Lee QR (identificador opaco) o ingresa número manualmente
        ↓
Consulta ticket (Application)
        ↓
Valida: existe, no duplicado, corresponde a función/sala, asientos disponibles
        ↓
Registro transaccional de asistencia (PostgreSQL)
        ↓
Respuesta visual: Éxito / Duplicado / Función incorrecta / No encontrado / Datos incompletos
        ↓
Vuelve al escáner inmediatamente (sin formularios innecesarios)
```

## 6. Transaccionalidad y concurrencia

Operaciones críticas (registro de ingreso, confirmación de importación) se ejecutan en transacciones PostgreSQL con:
- Constraints de unicidad (número de ticket, externalCode, función+asiento).
- Bloqueo adecuado para evitar doble contabilización bajo solicitudes concurrentes.
- Idempotencia: procesar varias veces el mismo ticket no genera registros duplicados ni incrementa asistencia más de una vez.

## 7. Seguridad desde el diseño

- Autenticación mediante Supabase Auth.
- Row Level Security (RLS) en todas las tablas sensibles.
- Políticas por rol: ADMIN, SUPERVISOR, TICKET_OPERATOR, ACCESS_OPERATOR.
- Validación de permisos en backend (nunca confiar solo en el frontend).
- `SUPABASE_SERVICE_ROLE_KEY` nunca se incluye en el cliente.
- Auditoría de operaciones importantes en tabla `audit_logs`.

## 8. Manejo de errores y estados de UI

Toda operación asíncrona maneja explícitamente: loading, empty, error, success y estado normal con datos. No se muestran pantallas blancas ni errores técnicos al usuario. Errores tipados en domain y application; presentación muestra mensajes amigables.

## 9. Dependencias entre capas (resumen)

| Capa | Puede importar de... | No puede importar de... |
|------|----------------------|-------------------------|
| Domain | Ninguna (autosuficiente) | Application, Infrastructure, Presentation |
| Application | Domain | Infrastructure, Presentation |
| Infrastructure | Domain, Application | Presentation |
| Presentation | Application, Domain | Infrastructure (solo a través de Application) |

---
*Documento generado en la FASE 0.*