-- CineControl - Migración inicial del esquema
-- Se ejecuta una sola vez al desplegar el proyecto

-- Extensión para UUID
create extension if not exists pgcrypto;

-- ============================================
-- Tablas base
-- ============================================

create table branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table profiles (
  id uuid references auth.users not null primary key,
  email text not null,
  full_name text,
  role text not null check (role in ('ADMIN','SUPERVISOR','TICKET_OPERATOR','ACCESS_OPERATOR')) default 'ACCESS_OPERATOR',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table rooms (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references branches(id) on delete restrict,
  number text not null,
  name text,
  capacity integer not null check (capacity > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (branch_id, number)
);

create table movies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  original_title text,
  duration_minutes integer check (duration_minutes > 0),
  classification text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table showtimes (
  id uuid primary key default gen_random_uuid(),
  movie_id uuid not null references movies(id) on delete restrict,
  room_id uuid not null references rooms(id) on delete restrict,
  show_date date not null,
  show_time time not null,
  end_time time,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (room_id, show_date, show_time)
);

-- ============================================
-- Tickets y asistencia
-- ============================================

create table tickets (
  id uuid primary key default gen_random_uuid(),
  showtime_id uuid not null references showtimes(id) on delete restrict,
  ticket_number text not null,
  external_code text,
  source_type text not null check (source_type in ('PHYSICAL','ONLINE')),
  customer_name text,
  quantity integer not null check (quantity > 0),
  status text not null check (status in ('REGISTERED','PENDING','CHECKED_IN','REJECTED','CANCELLED')) default 'REGISTERED',
  ocr_confidence numeric(3,2),
  ocr_raw_text text,
  image_url text,
  image_sha256 text,
  requires_review boolean not null default false,
  review_notes text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (ticket_number),
  unique (external_code)
);

create table ticket_seats (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete cascade,
  seat_code text not null,
  showtime_id uuid not null references showtimes(id) on delete restrict,
  is_checked_in boolean not null default false,
  checked_in_at timestamptz,
  checked_in_by uuid references profiles(id),
  unique (showtime_id, seat_code)
);

create table attendance_records (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete restrict,
  showtime_id uuid not null references showtimes(id) on delete restrict,
  checked_in_at timestamptz not null default now(),
  checked_in_by uuid not null references profiles(id),
  unique (ticket_id)
);

-- ============================================
-- Importación de tickets
-- ============================================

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
  parsed_seats text[],
  parsed_quantity integer,
  parsed_source_type text,
  confidence numeric(3,2),
  warnings text[],
  status text not null check (status in ('PENDING_REVIEW','APPROVED','REJECTED','DUPLICATE')) default 'PENDING_REVIEW',
  reviewed_by uuid references profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- ============================================
-- Auditoría
-- ============================================

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address inet,
  created_at timestamptz not null default now()
);

-- ============================================
-- Índices
-- ============================================

create index idx_tickets_showtime on tickets(showtime_id);
create index idx_tickets_ticket_number on tickets(ticket_number);
create index idx_tickets_external_code on tickets(external_code);
create index idx_tickets_source_type on tickets(source_type);
create index idx_tickets_status on tickets(status);
create index idx_tickets_created_at on tickets(created_at);

create index idx_attendance_showtime on attendance_records(showtime_id);
create index idx_attendance_checked_in_at on attendance_records(checked_in_at);

create index idx_ticket_seats_showtime on ticket_seats(showtime_id, seat_code);

create index idx_import_items_batch on ticket_import_items(batch_id);
create index idx_import_items_status on ticket_import_items(status);

create index idx_showtimes_date_room on showtimes(show_date, room_id);
create index idx_showtimes_movie on showtimes(movie_id);

-- ============================================
-- Triggers de updated_at
-- ============================================

create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

do $$
declare
  tbl record;
begin
  for tbl in select tablename from pg_tables where schemaname = 'public' loop
    execute format('create trigger update_%I_updated_at before update on public.%I for each row execute function update_updated_at_column()', tbl.tablename, tbl.tablename);
  end loop;
end $$;
