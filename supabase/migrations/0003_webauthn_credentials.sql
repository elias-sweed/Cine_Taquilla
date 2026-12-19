-- CineControl - Migración para credenciales WebAuthn (acceso biométrico)
-- Se aplica después de 0002_rls_policies.sql

create table if not exists webauthn_credentials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,                    -- nombre descriptivo del dispositivo, ej. "MacBook Pro Touch ID"
  credential_id text not null unique,    -- ID de credencial pública (base64url)
  public_key text not null,              -- clave pública COSE (base64url)
  counter bigint not null default 0,     -- contador de uso para detección de clonación
  device_type text not null check (device_type in ('touch_id','windows_hello','fingerprint','security_key','other')),
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, credential_id)
);

-- Tabla temporal para challenges de WebAuthn (autenticación y registro)
create table if not exists webauthn_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge text not null,
  type text not null check (type in ('registration', 'authentication')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index idx_webauthn_challenges_user_id on webauthn_challenges(user_id);
create index idx_webauthn_challenges_expires_at on webauthn_challenges(expires_at);

-- Índices para consultas rápidas
create index idx_webauthn_credentials_user_id on webauthn_credentials(user_id);
create index idx_webauthn_credentials_credential_id on webauthn_credentials(credential_id);

-- Habilitar RLS
alter table webauthn_credentials enable row level security;

-- Políticas RLS
-- Los usuarios pueden leer sus propias credenciales
create policy "users_read_own_webauthn_credentials" on webauthn_credentials
  for select using (auth.uid() = user_id);

-- Los usuarios pueden insertar sus propias credenciales
create policy "users_insert_own_webauthn_credentials" on webauthn_credentials
  for insert with check (auth.uid() = user_id);

-- Los usuarios pueden actualizar sus propias credenciales
create policy "users_update_own_webauthn_credentials" on webauthn_credentials
  for update using (auth.uid() = user_id);

-- Los usuarios pueden eliminar sus propias credenciales
create policy "users_delete_own_webauthn_credentials" on webauthn_credentials
  for delete using (auth.uid() = user_id);

-- ADMIN puede leer todas las credenciales (para auditoría)
create policy "admin_read_all_webauthn_credentials" on webauthn_credentials
  for select using (
    exists (
      select 1 from profiles p where p.id = auth.uid() and p.role = 'ADMIN' and p.is_active = true
    )
  );

-- RLS para webauthn_challenges
alter table webauthn_challenges enable row level security;

create policy "users_manage_own_challenges" on webauthn_challenges
  for all using (auth.uid() = user_id);

-- Trigger de updated_at para challenges
do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'update_webauthn_challenges_updated_at'
  ) then
    create trigger update_webauthn_challenges_updated_at
    before update on webauthn_challenges
    for each row
    execute function update_updated_at_column();
  end if;
end $$;

-- Trigger de updated_at para credenciales
do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'update_webauthn_credentials_updated_at'
  ) then
    create trigger update_webauthn_credentials_updated_at
    before update on webauthn_credentials
    for each row
    execute function update_updated_at_column();
  end if;
end $$;
