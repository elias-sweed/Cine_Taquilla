# CineControl — Visión General del Proyecto

## 1. Propósito

CineControl es una aplicación web profesional de control de taquilla, tickets y asistencia para salas de cine. Su objetivo es eliminar el conteo manual de tickets físicos y la revisión individual de fotografías de tickets online, reemplazando ambos procesos por un flujo digital, auditable y seguro.

## 2. Contexto del negocio

El cine opera seis (6) salas y comercializa entradas mediante dos modalidades independientes:

| Modalidad | Origen | Identificador | Datos descriptivos |
|-----------|--------|---------------|--------------------|
| Física (boletería) | Compra en taquilla | Número único impreso, ej. `#03-B511-30851` | Impreso en la boleta que conserva el cliente |
| Online | Compra por Internet | Código QR opaco, ej. `WP09I-------` | Impreso en el comprobante digital |

### Restricciones críticas

1. **No se tiene acceso al sistema de boletería** (ni código fuente, ni base de datos, ni API). CineControl debe operar de forma independiente.
2. **No se asume que los tickets físicos tengan QR ni código de barras.** La identificación puede hacerse por número impreso, captura de boleta o registro manual asistido.
3. **El QR de tickets online devuelve una cadena de texto opaca (identificador externo). No contiene película, sala, fecha ni asientos.** Nunca se debe intentar interpretar ni inventar información a partir del QR.
4. Cada fotografía de ticket online corresponde a una compra distinta con su propio identificador y datos.
5. CineControl no puede modificar el sistema existente; solo registrar lo que ocurre en la taquilla y en el acceso a salas.

## 3. Objetivo principal

Permitir registrar y procesar tickets físicos y digitales, leer información mediante OCR, leer QR como identificador, registrar ingresos a salas, detectar duplicados, controlar las seis salas, diferenciar modalidades, administrar funciones futuras y generar reportes automáticos de ventas registradas vs. asistencia real.

## 4. Módulos funcionales

1. **Autenticación y usuarios** — roles ADMIN, SUPERVISOR, TICKET_OPERATOR, ACCESS_OPERATOR.
2. **Configuración del cine** — sedes, salas, películas, funciones, capacidades.
3. **Tickets e importación inteligente** — subida de fotografías, OCR, lectura QR, parser, revisión humana, detección de duplicados, lotes de importación.
4. **Control de ingresos (acceso)** — escáner móvil, búsqueda de ticket, validación, registro transaccional de asistencia.
5. **Dashboard administrativo** — estado de las seis salas, entradas registradas, ingresos, pendientes, asistencia porcentual.
6. **Reportes** — por día, semana, mes, película, sala, función, modalidad; exportación Excel/CSV.
7. **Auditoría** — registro de operaciones importantes.

## 5. Roles de usuario

| Rol | Responsabilidades |
|-----|-------------------|
| ADMIN | Gestión completa: usuarios, roles, configuración, reportes, auditoría. |
| SUPERVISOR | Dashboard, reportes, revisión de importaciones, control de asistencia. |
| TICKET_OPERATOR | Importación de tickets, revisión OCR, gestión de tickets. |
| ACCESS_OPERATOR | Selección de función, escaneo, registro de ingresos en sala. |

## 6. Stack tecnológico (planificado)

- Frontend: React, TypeScript (strict), Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, React Hook Form, Zod, Lucide React.
- Backend/Persistencia: Supabase, PostgreSQL, Supabase Auth, Edge Functions, RLS.
- OCR: interfaz `OcrProvider` desacoplada; Tesseract.js como proveedor local inicial, proveedor externo intercambiable.
- QR: librería especializada (ZXing), separada de OCR.
- Pruebas: Vitest, React Testing Library, Playwright.

## 7. Criterios de aceptación (resumen)

1. Registrar un ticket físico con número único.
2. Importar un ticket online mediante fotografía.
3. Leer el identificador QR aunque solo contenga texto opaco.
4. Extraer película, sala, fecha, horario y asientos mediante OCR.
5. Solicitar revisión humana cuando el OCR no tenga certeza suficiente.
6. Registrar compras para funciones futuras sin contabilizarlas como asistencia del día actual.
7. Diferenciar ventas registradas de ingresos reales.
8. Registrar correctamente tickets con múltiples asientos.
9. Evitar ingresos duplicados incluso con solicitudes simultáneas.
10. Mostrar la asistencia de las seis salas.
11. Diferenciar entradas físicas y online.
12. Generar reportes sin conteo manual.
13. Funcionar desde celulares y computadoras.
14. Proteger datos mediante autenticación, roles y RLS.

## 8. Principios de ingeniería obligatorios

Clean Architecture, SOLID, simplicidad al estilo Linus Torvalds, Bulletproof React (arquitectura por funcionalidades), programación defensiva, funciones puras, idempotencia, inmutabilidad, tolerancia a fallos, código auto-documentado y pruebas desde el inicio.

---
*Documento generado en la FASE 0. Revisar antes de iniciar la FASE 1.*