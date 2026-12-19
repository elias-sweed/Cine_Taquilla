-- CineControl - FASE 3: operativa de registro de entradas y control de asistencia
-- Migración NUEVA y compatible: no modifica las migraciones anteriores.
-- Aplica después de 0004_fix_rls_recursion.sql

-- ============================================
-- 1. Tickets online sin número físico obligatorio
-- ============================================

alter table tickets alter column ticket_number drop not null;

alter table tickets drop constraint if exists tickets_ticket_number_key;

create unique index if not exists ux_tickets_ticket_number
  on tickets(ticket_number)
  where ticket_number is not null;

-- ============================================
-- 2. Asistencia individual (por asiento)
-- ============================================

-- attendance_records pasa a representar "una persona ingresó":
--   - ticket sin asientos  -> una fila por ticket (ticket_seat_id null)
--   - ticket con asientos  -> una fila por asiento (ticket_seat_id no null)
alter table attendance_records
  add column if not exists ticket_seat_id uuid references ticket_seats(id) on delete restrict;

alter table attendance_records drop constraint if exists attendance_records_ticket_id_key;

create unique index if not exists ux_attendance_ticket_without_seat
  on attendance_records(ticket_id)
  where ticket_seat_id is null;

create unique index if not exists ux_attendance_seat
  on attendance_records(ticket_seat_id)
  where ticket_seat_id is not null;

create index if not exists idx_attendance_ticket on attendance_records(ticket_id);

-- ============================================
-- 3. RLS adicional para la operativa FASE 3
-- ============================================

-- El operador de taquilla también debe poder insertar asientos al registrar tickets físicos
drop policy if exists "ticket_operator_insert_ticket_seats" on ticket_seats;
create policy "ticket_operator_insert_ticket_seats" on ticket_seats
  for insert with check (
    exists (
      select 1 from profiles p
      where p.id = auth.uid()
        and p.role in ('TICKET_OPERATOR', 'ACCESS_OPERATOR', 'SUPERVISOR', 'ADMIN')
        and p.is_active = true
    )
  );

-- ============================================
-- 4. Vista resumen por función (registradas / ingresaron / pendientes)
-- ============================================

create or replace view v_showtime_summary
with (security_invoker = true)
as
select
  s.id            as showtime_id,
  s.show_date,
  s.show_time,
  s.room_id,
  r.number        as room_number,
  s.movie_id,
  m.title         as movie_title,
  coalesce(t.tickets_registered, 0)::int  as tickets_registered,
  coalesce(t.entries_registered, 0)::int  as entries_registered,
  coalesce(a.checked_in, 0)::int          as checked_in,
  greatest(coalesce(t.entries_registered, 0) - coalesce(a.checked_in, 0), 0)::int as pending
from showtimes s
join rooms r on r.id = s.room_id
join movies m on m.id = s.movie_id
left join (
  select showtime_id,
         count(*)::int        as tickets_registered,
         sum(quantity)::int   as entries_registered
  from tickets
  where status not in ('CANCELLED', 'REJECTED')
  group by showtime_id
) t on t.showtime_id = s.id
left join (
  select showtime_id, count(*)::int as checked_in
  from attendance_records
  group by showtime_id
) a on a.showtime_id = s.id;

-- ============================================
-- 5. RPC: registrar ticket + asientos de forma transaccional
-- ============================================

create or replace function register_ticket(
  p_showtime_id uuid,
  p_ticket_number text,
  p_external_code text,
  p_source_type text,
  p_customer_name text,
  p_seats text[],
  p_ocr_confidence numeric default null,
  p_ocr_raw_text text default null,
  p_image_sha256 text default null,
  p_requires_review boolean default false
) returns tickets
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_ticket tickets;
  v_qty int;
  v_seat text;
begin
  if auth.uid() is null then
    raise exception 'No autenticado';
  end if;

  if p_source_type not in ('PHYSICAL', 'ONLINE') then
    raise exception 'Tipo de origen inválido: %', p_source_type;
  end if;

  v_qty := coalesce(array_length(p_seats, 1), 0);
  if v_qty = 0 then
    v_qty := 1;
  end if;

  insert into tickets (
    showtime_id, ticket_number, external_code, source_type,
    customer_name, quantity, ocr_confidence, ocr_raw_text,
    image_sha256, requires_review, created_by
  ) values (
    p_showtime_id,
    nullif(trim(p_ticket_number), ''),
    nullif(trim(p_external_code), ''),
    p_source_type,
    nullif(trim(p_customer_name), ''),
    v_qty,
    p_ocr_confidence,
    p_ocr_raw_text,
    p_image_sha256,
    coalesce(p_requires_review, false),
    auth.uid()
  )
  returning * into v_ticket;

  if array_length(p_seats, 1) is not null then
    foreach v_seat in array p_seats loop
      if trim(v_seat) <> '' then
        insert into ticket_seats (ticket_id, seat_code, showtime_id)
        values (v_ticket.id, upper(trim(v_seat)), p_showtime_id);
      end if;
    end loop;
  end if;

  return v_ticket;
end;
$$;

revoke execute on function register_ticket(uuid, text, text, text, text, text[], numeric, text, text, boolean) from anon;
grant execute on function register_ticket(uuid, text, text, text, text, text[], numeric, text, text, boolean) to authenticated;

-- ============================================
-- 6. RPC: registrar ingreso (individual o total) de forma atómica
-- ============================================

create or replace function check_in_ticket(
  p_ticket_id uuid,
  p_seat_ids uuid[] default null
) returns setof attendance_records
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket tickets;
  v_seat_id uuid;
  v_total int;
  v_checked int;
  v_role text;
begin
  if auth.uid() is null then
    raise exception 'No autenticado';
  end if;

  select p.role into v_role from profiles p where p.id = auth.uid() and p.is_active = true;
  if v_role is null or v_role not in ('ACCESS_OPERATOR', 'SUPERVISOR', 'ADMIN') then
    raise exception 'No autorizado para registrar ingresos';
  end if;

  select * into v_ticket from tickets where id = p_ticket_id;
  if not found then
    raise exception 'Ticket no encontrado';
  end if;
  if v_ticket.status in ('CANCELLED', 'REJECTED') then
    raise exception 'El ticket está % y no permite ingreso', v_ticket.status;
  end if;

  select count(*) into v_total from ticket_seats where ticket_id = p_ticket_id;

  if p_seat_ids is null or array_length(p_seat_ids, 1) is null then
    if v_total > 0 then
      -- Ingresar todos los asientos pendientes del ticket
      for v_seat_id in
        select id from ticket_seats where ticket_id = p_ticket_id and is_checked_in = false
      loop
        insert into attendance_records (ticket_id, ticket_seat_id, showtime_id, checked_in_by)
        values (p_ticket_id, v_seat_id, v_ticket.showtime_id, auth.uid());
        update ticket_seats
           set is_checked_in = true, checked_in_at = now(), checked_in_by = auth.uid()
         where id = v_seat_id;
      end loop;
    else
      insert into attendance_records (ticket_id, ticket_seat_id, showtime_id, checked_in_by)
      values (p_ticket_id, null, v_ticket.showtime_id, auth.uid());
    end if;
  else
    foreach v_seat_id in array p_seat_ids loop
      if not exists (
        select 1 from ticket_seats where id = v_seat_id and ticket_id = p_ticket_id
      ) then
        raise exception 'El asiento no pertenece al ticket';
      end if;
      insert into attendance_records (ticket_id, ticket_seat_id, showtime_id, checked_in_by)
      values (p_ticket_id, v_seat_id, v_ticket.showtime_id, auth.uid());
      update ticket_seats
         set is_checked_in = true, checked_in_at = now(), checked_in_by = auth.uid()
       where id = v_seat_id;
    end loop;
  end if;

  -- El ticket queda CHECKED_IN solo cuando el ingreso está completo
  select count(*) into v_checked from attendance_records where ticket_id = p_ticket_id;
  if v_total = 0 or v_checked >= v_total then
    update tickets set status = 'CHECKED_IN', updated_at = now() where id = p_ticket_id;
  end if;

  return query select * from attendance_records where ticket_id = p_ticket_id;
end;
$$;

revoke execute on function check_in_ticket(uuid, uuid[]) from anon;
grant execute on function check_in_ticket(uuid, uuid[]) to authenticated;
