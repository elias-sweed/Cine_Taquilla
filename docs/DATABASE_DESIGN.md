# CineControl — Diseño de Base de Datos

## 1. Estrategia

- Identificadores internos: **UUID** (generados en PostgreSQL con `gen_random_uuid()`).
- Claves foráneas entre todas las entidades relacionadas.
- Constraints: `UNIQUE`, `CHECK`, `NOT NULL`, índices apropiados para consultas frecuentes.
- Timestamps: `created_at` y `updated_at` en todas las tablas.
- Auditoría: tabla `audit_logs` para operaciones importantes.
- Row Level Security (RLS) habilitado en tablas sensibles, con políticas por rol.
- Migraciones versionadas (Supabase CLI o archivos SQL versionados en `supabase/migrations`).

## 2. Roles de base de datos

| Rol | Descripción |
|-----|-------------|
| ADMIN | Acceso total a todas las tablas y operaciones. |
| SUPERVISOR | Lectura de dashboard y reportes; escritura en importaciones y asistencia (con restricciones). |
| TICKET_OPERATOR | Escritura en tickets, importaciones y revisión OCR. |
| ACCESS_OPERATOR | Escritura en asistencia; lectura de tickets y showtimes. |

## 3. Esquema de tablas

### profiles
Usuarios autenticados por Supabase Auth.

```sql
create table profiles (
  id uuid references auth.users not null primary key,
  email text not null,
  full_name text,
  role text not null check (role in ('ADMIN','SUPERVISOR','TICKET_OPERATOR','ACCESS_OPERATOR')) default 'ACCESS_OPERATOR',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### branches
Sedes del cine (actualmente una sede, pero modelado para escalar).

```sql
create table branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### rooms
Salas de cine.

```sql
create table rooms (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references branches(id) on delete restrict,
  number text not null,                 -- ej. "01", "02" ... "06"
  name text,
  capacity integer not null check (capacity > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (branch_id, number)
);
```

### movies
Películas en cartelera.

```sql
create table movies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  original_title text,
  duration_minutes integer check (duration_minutes > 0),
  classification text,                  -- ej. (R), (DOB)
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### showtimes
Funciones programadas (futuras y vigentes).

```sql
create table showtimes (
  id uuid primary key default gen_random_uuid(),
  movie_id uuid not null references movies(id) on delete restrict,
  room_id uuid not null references rooms(id) on delete restrict,
  show_date date not null,
  show_time time not null,
  end_time time,
    -- end_time se deriva de show_time + duration_minutes (trigger o aplicación)
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (room_id, show_date, show_time)
);
```

### tickets
Tickets registrados (físicos y online).

```sql
create table tickets (
  id uuid primary key default gen_random_uuid(),
  showtime_id uuid not null references showtimes(id) on delete restrict,
  ticket_number text not null,          -- número físico impreso, ej. "03-B511-30851"
  external_code text,                   -- identificador opaco del QR online, ej. "WP09I-------"
  source_type text not null check (source_type in ('PHYSICAL','ONLINE')),
  customer_name text,
  quantity integer not null check (quantity > 0),   -- cantidad de personas/asientos del ticket
  status text not null check (status in ('REGISTERED','PENDING','CHECKED_IN','REJECTED','CANCELLED')) default 'REGISTERED',
  ocr_confidence numeric(3,2),          -- 0.00 a 1.00
  ocr_raw_text text,                    -- texto bruto del OCR para auditoría/revisión
  image_url text,                       -- referencia al archivo original en Storage
  image_sha256 text,                    -- hash del archivo para detección de duplicados
  requires_review boolean not null default false,
  review_notes text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (ticket_number),
  unique (external_code)
);
```

### ticket_seats
Asientos individuales asociados a un ticket (control por asiento).

```sql
create table ticket_seats (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete cascade,
  seat_code text not null,              -- ej. "H08", "H09"
  showtime_id uuid not null references showtimes(id) on delete restrict,
  is_checked_in boolean not null default false,
  checked_in_at timestamptz,
  checked_in_by uuid references profiles(id),
  unique (showtime_id, seat_code)
);
```

### attendance_records
Registro de ingresos a salas (una fila por ingreso validado).

```sql
create table attendance_records (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete restrict,
  showtime_id uuid not null references showtimes(id) on delete restrict,
  checked_in_at timestamptz not null default now(),
  checked_in_by uuid not null references profiles(id),
  unique (ticket_id)
);
```

### ticket_import_batches
Lotes de importación de fotografías (traza de cada subida).

```sql
create table ticket_import_batches (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references profiles(id),
  total_items integer not null default 0,
  imported_items integer not null default 0,
  rejected_items integer not null default 0,
  duplicate_items integer not null default 0,
  status text not null check (status in ('PENDING','REVIEWING','COMPLETED','PARTIAL','FAILED')) default 'PENDING',
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
```

### ticket_import_items
Ítems individuales de un lote de importación (antes de confirmación humana).

```sql
create table ticket_import_items (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references ticket_import_batches(id) on delete cascade,
  image_url text not null,
  image_sha256 text not null,
  qr_external_code text,
  ocr_raw_text text,
  parsed_ticket_number text,
  parsed_customer_name text,
  parsed_movie_title text,
  parsed_branch_name text,
  parsed_room_number text,
  parsed_show_date date,
  parsed_show_time time,
  parsed_seats text[],                  -- ej. {"H08","H09"}
  parsed_quantity integer,
  parsed_source_type text,
  confidence numeric(3,2),
  warnings text[],
  status text not null check (status in ('PENDING_REVIEW','APPROVED','REJECTED','DUPLICATE')) default 'PENDING_REVIEW',
  reviewed_by uuid references profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
```

### audit_logs
Traza de operaciones importantes.

```sql
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id),
  action text not null,                 -- ej. "TICKET_IMPORT", "CHECK_IN", "TICKET_CANCEL"
  entity_type text not null,
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address inet,
  created_at timestamptz not null default now()
);
```

## 4. Índices recomendados

```sql
-- Búsquedas frecuentes de tickets
create index idx_tickets_showtime on tickets(showtime_id);
create index idx_tickets_ticket_number on tickets(ticket_number);
create index idx_tickets_external_code on tickets(external_code);
create index idx_tickets_source_type on tickets(source_type);
create index idx_tickets_status on tickets(status);
create index idx_tickets_created_at on tickets(created_at);

-- Control de asistencia por función
create index idx_attendance_showtime on attendance_records(showtime_id);
create index idx_attendance_checked_in_at on attendance_records(checked_in_at);

-- Asientos por función (duplicidad y disponibilidad)
create index idx_ticket_seats_showtime on ticket_seats(showtime_id, seat_code);

-- Importaciones
create index idx_import_items_batch on ticket_import_items(batch_id);
create index idx_import_items_status on ticket_import_items(status);

-- Funciones por fecha y sala
create index idx_showtimes_date_room on showtimes(show_date, room_id);
create index idx_showtimes_movie on showtimes(movie_id);
```

## 5. Políticas RLS (resumen)

Todas las tablas sensibles habilitan RLS. Las políticas se definen por rol:

- `profiles`: lectura propia siempre; ADMIN y SUPERVISOR leen todos.
- `tickets`, `ticket_seats`, `attendance_records`: ACCESS_OPERATOR y TICKET_OPERATOR pueden leer y escribir según su módulo; ADMIN y SUPERVISOR tienen acceso total.
- `ticket_import_batches`, `ticket_import_items`: TICKET_OPERATOR, SUPERVISOR y ADMIN.
- `audit_logs`: solo lectura para ADMIN y SUPERVISOR; escritura solo por triggers/backend.

## 6. Integridad transaccional

- Registro de ingreso: transacción que verifica existencia del ticket, que no exista `attendance_records` para ese `ticket_id`, que el asiento exista en `ticket_seats` y no esté ya marcado como `is_checked_in`, y que el `showtime_id` coincida.
- Confirmación de importación: transacción que verifica unicidad de `ticket_number` y `external_code`, inserta ticket, inserta asientos y marca ítems del lote como `APPROVED`.

## 7. Migraciones

Los archivos SQL de migración se versionan en `supabase/migrations/` con nombres tipo `0001_initial_schema.sql`, `0002_rls_policies.sql`, etc.

---
*Documento generado en la FASE 0. Pendiente de revisión antes de ejecutar en Supabase.*