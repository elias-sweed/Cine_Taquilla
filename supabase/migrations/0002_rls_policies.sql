-- CineControl - Políticas de Row Level Security (RLS)
-- Se aplican después de 0001_initial_schema.sql

-- Habilitar RLS en todas las tablas sensibles
alter table profiles enable row level security;
alter table branches enable row level security;
alter table rooms enable row level security;
alter table movies enable row level security;
alter table showtimes enable row level security;
alter table tickets enable row level security;
alter table ticket_seats enable row level security;
alter table attendance_records enable row level security;
alter table ticket_import_batches enable row level security;
alter table ticket_import_items enable row level security;
alter table audit_logs enable row level security;

-- ============================================
-- profiles
-- ============================================

-- Los usuarios pueden leer su propio perfil
create policy "users_read_own_profile" on profiles
  for select using (auth.uid() = id);

-- ADMIN y SUPERVISOR pueden leer todos los perfiles
create policy "admin_supervisor_read_all_profiles" on profiles
  for select using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role in ('ADMIN','SUPERVISOR') and p.is_active = true
    )
  );

-- ADMIN puede gestionar perfiles
create policy "admin_manage_profiles" on profiles
  for all using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role = 'ADMIN' and p.is_active = true
    )
  );

-- ============================================
-- branches
-- ============================================

create policy "authenticated_read_branches" on branches
  for select using (auth.uid() is not null);

create policy "admin_manage_branches" on branches
  for all using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role = 'ADMIN' and p.is_active = true
    )
  );

-- ============================================
-- rooms
-- ============================================

create policy "authenticated_read_rooms" on rooms
  for select using (auth.uid() is not null);

create policy "admin_manage_rooms" on rooms
  for all using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role = 'ADMIN' and p.is_active = true
    )
  );

-- ============================================
-- movies
-- ============================================

create policy "authenticated_read_movies" on movies
  for select using (auth.uid() is not null);

create policy "admin_manage_movies" on movies
  for all using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role = 'ADMIN' and p.is_active = true
    )
  );

-- ============================================
-- showtimes
-- ============================================

create policy "authenticated_read_showtimes" on showtimes
  for select using (auth.uid() is not null);

create policy "admin_manage_showtimes" on showtimes
  for all using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role = 'ADMIN' and p.is_active = true
    )
  );

-- ============================================
-- tickets
-- ============================================

-- Cualquier usuario autenticado puede leer tickets
create policy "authenticated_read_tickets" on tickets
  for select using (auth.uid() is not null);

-- TICKET_OPERATOR, SUPERVISOR, ADMIN pueden crear tickets
create policy "operator_create_tickets" on tickets
  for insert with check (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role in ('TICKET_OPERATOR','SUPERVISOR','ADMIN') and p.is_active = true
    )
  );

-- TICKET_OPERATOR, SUPERVISOR, ADMIN pueden actualizar tickets
create policy "operator_update_tickets" on tickets
  for update using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role in ('TICKET_OPERATOR','SUPERVISOR','ADMIN') and p.is_active = true
    )
  );

-- ============================================
-- ticket_seats
-- ============================================

create policy "authenticated_read_ticket_seats" on ticket_seats
  for select using (auth.uid() is not null);

create policy "access_operator_manage_ticket_seats" on ticket_seats
  for all using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role in ('ACCESS_OPERATOR','SUPERVISOR','ADMIN') and p.is_active = true
    )
  );

-- ============================================
-- attendance_records
-- ============================================

create policy "authenticated_read_attendance" on attendance_records
  for select using (auth.uid() is not null);

create policy "access_operator_create_attendance" on attendance_records
  for insert with check (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role in ('ACCESS_OPERATOR','SUPERVISOR','ADMIN') and p.is_active = true
    )
  );

-- ============================================
-- ticket_import_batches
-- ============================================

create policy "authenticated_read_import_batches" on ticket_import_batches
  for select using (auth.uid() is not null);

create policy "ticket_operator_manage_import_batches" on ticket_import_batches
  for all using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role in ('TICKET_OPERATOR','SUPERVISOR','ADMIN') and p.is_active = true
    )
  );

-- ============================================
-- ticket_import_items
-- ============================================

create policy "authenticated_read_import_items" on ticket_import_items
  for select using (auth.uid() is not null);

create policy "ticket_operator_manage_import_items" on ticket_import_items
  for all using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role in ('TICKET_OPERATOR','SUPERVISOR','ADMIN') and p.is_active = true
    )
  );

-- ============================================
-- audit_logs
-- ============================================

-- Solo ADMIN y SUPERVISOR pueden leer auditoría
create policy "admin_supervisor_read_audit_logs" on audit_logs
  for select using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role in ('ADMIN','SUPERVISOR') and p.is_active = true
    )
  );

-- Solo el sistema (backend/trigger) escribe auditoría
-- No hay política de inserción para usuarios directos
