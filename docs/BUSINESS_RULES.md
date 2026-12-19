# CineControl — Reglas de Negocio

Estas reglas tienen prioridad sobre cualquier decisión de implementación. Se aplican en la capa Domain y se validan en backend.

## 6.1 Venta y asistencia son conceptos diferentes

- Un ticket vendido (registrado) no implica que la persona haya ingresado.
- Estados mínimos del ticket: `REGISTERED`, `PENDING`, `CHECKED_IN`, `REJECTED`, `CANCELLED`.
- `CANCELLED` solo cuando exista información confiable para establecerlo.
- Nunca se cambia automáticamente a `CHECKED_IN` al importar una fotografía.
- El ingreso (`CHECKED_IN`) se registra únicamente cuando se confirma la presencia física del cliente.

## 6.2 Funciones futuras

- El sistema maneja correctamente fechas y horarios de función.
- Una compra anticipada (ej. viernes para domingo 18:10) se registra con:
  - fecha de registro: viernes,
  - fecha de función: domingo,
  - sala y asientos correspondientes,
  - asistencia: 0 hasta que ingresen.
- Nunca se contabiliza una compra anticipada como asistencia del día de compra.
- La asistencia se agrupa por fecha y función, no solo por fecha de registro.

## 6.3 Control por asientos

- Una compra puede contener uno o varios asientos.
- La cantidad de personas se calcula según los asientos válidos asociados al ticket, no según la cantidad de comprobantes.
- Ejemplo: ticket A con asientos H08 y H09 = 2 personas; ticket B con asiento H10 = 1 persona; total = 3 personas.
- Cada asiento de una función es único: no puede estar asociado a dos tickets distintos.

## 6.4 Detección de duplicados

- Tickets físicos y online tienen identificadores únicos.
- Restricciones de unicidad en PostgreSQL para:
  - número de ticket (`ticket_number`),
  - código externo QR (`external_code`),
  - combinación función + asiento (`showtime_id`, `seat_code`).
- La validación es transaccional y segura frente a solicitudes concurrentes.
- Procesar varias veces el mismo ticket no genera registros duplicados ni incrementa la asistencia más de una vez (idempotencia).
- No se permite reutilizar un ticket ya utilizado para ingreso.

## 6.5 Diferenciación de modalidades

- Todo ticket tiene un origen: `PHYSICAL` u `ONLINE`.
- Los reportes deben permitir separar ambas modalidades.
- El QR de online es un identificador opaco; no contiene datos descriptivos.
- Los tickets físicos pueden no tener QR ni código de barras.

## 7. Importación inteligente

- Se admiten formatos: JPG, JPEG, PNG, WEBP.
- Se valida formato y tamaño antes de procesar.
- Se genera previsualización antes del procesamiento.
- Se detectan códigos QR (identificador opaco) y se extrae texto mediante OCR.
- El parser transforma texto bruto en `TicketImportCandidate` tipado.
- Campos no identificables se devuelven como `null` con advertencia. Nunca se inventan valores.
- Se implementa bandeja de revisión humana para corregir película, sala, fecha, hora, asientos y número de ticket.
- No se guardan automáticamente tickets con datos críticos ambiguos (`requires_review = true`).
- Detección de duplicados por: hash SHA-256 del archivo, código externo QR, número de ticket, y función + asiento.
- El hash de imagen no es el único mecanismo de detección de duplicados.

## 8. Control de ingresos (acceso)

- El trabajador selecciona función o sala antes de escanear.
- Se acepta lectura QR (identificador opaco) o introducción manual del identificador.
- Para tickets físicos sin QR: introducción del número de ticket, búsqueda exacta, captura de fotografía, OCR asistido.
- El sistema valida que el ticket corresponda a la función y sala seleccionadas.
- Respuestas visuales obligatorias:
  - Éxito: "INGRESO REGISTRADO CORRECTAMENTE"
  - Duplicado: "ESTE TICKET YA FUE UTILIZADO"
  - Función incorrecta: "ESTE TICKET CORRESPONDE A OTRA FUNCIÓN"
  - No encontrado: "NO SE ENCONTRÓ EL TICKET"
  - Datos incompletos: "EL TICKET REQUIERE VERIFICACIÓN"
- La interfaz permite volver al escáner inmediatamente después de cada lectura.
- No se utiliza Optimistic UI en operaciones críticas de ingreso sin confirmación del servidor.

## 9. Dashboard y reportes

- El dashboard muestra las seis salas con: entradas registradas, personas ingresadas, personas pendientes, asistencia porcentual, entradas físicas, entradas online, funciones activas, funciones futuras.
- La asistencia se diferencia de las entradas registradas.
- Reportes por día, semana, mes, película, sala, función y modalidad de compra.
- Indicadores: entradas registradas, personas registradas, personas ingresadas, personas pendientes, porcentaje de asistencia, diferencia entre entradas registradas y asistencia.
- Exportación a Excel y CSV.
- Los reportes consultan datos persistidos, no estado exclusivo del frontend.

## 10. Tolerancia a fallos

- La aplicación soporta fallos de red, errores de OCR, imágenes ilegibles, desconexiones y respuestas inesperadas.
- Degradación gradual y recuperación controlada.
- Los datos no procesados se conservan para reintentos; nunca se pierde silenciosamente una importación.
- Estrategia de reintentos controlados.
- Si hay modo offline, las operaciones pendientes se guardan localmente y se sincronizan con idempotencia al recuperar conexión.
- No se autorizan dos ingresos offline del mismo ticket en dispositivos diferentes sin estrategia de sincronización y resolución de conflictos.

## 11. Seguridad

- Autenticación y roles: ADMIN, SUPERVISOR, TICKET_OPERATOR, ACCESS_OPERATOR.
- Los permisos se validan en backend; no se confía exclusivamente en el frontend.
- Los trabajadores no modifican registros históricos sin autorización.
- Auditoría de operaciones importantes.
- `SUPABASE_SERVICE_ROLE_KEY` no se almacena en el cliente.

---
*Documento generado en la FASE 0.*