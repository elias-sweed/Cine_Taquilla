-- CineControl - Corrección de recursión infinita en políticas RLS de profiles
-- Se aplica después de 0003_webauthn_credentials.sql

-- ============================================
-- Eliminar políticas problemáticas de profiles que causan recursión
-- ============================================

-- La política admin_supervisor_read_all_profiles consulta profiles dentro de profiles → recursión
drop policy if exists "admin_supervisor_read_all_profiles" on profiles;

-- La política admin_manage_profiles consulta profiles dentro de profiles → recursión
drop policy if exists "admin_manage_profiles" on profiles;

-- ============================================
-- Recrear políticas de profiles sin recursión
-- ============================================

-- Los usuarios pueden leer su propio perfil (sin recursión, comparación directa)
drop policy if exists "users_read_own_profile" on profiles;
create policy "users_read_own_profile" on profiles
  for select using (auth.uid() = id);

-- Cualquier usuario autenticado puede leer todos los perfiles
-- (para listar usuarios en dashboard, etc. El rol se valida en aplicación)
create policy "authenticated_read_profiles" on profiles
  for select using (auth.uid() is not null);

-- Los usuarios pueden actualizar su propio perfil
create policy "users_update_own_profile" on profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

-- ADMIN puede gestionar todos los perfiles usando auth.jwt() si el rol está en el metadata
-- Por ahora, permitir inserción/actualización a usuarios autenticados;
-- el rol se valida en la capa de aplicación
create policy "authenticated_manage_own_profile" on profiles
  for insert with check (auth.uid() = id);

-- Para permitir que ADMIN gestione cualquier perfil, se usa SECURITY DEFINER en Edge Functions
-- o se puede agregar una política basada en auth.jwt()->>'role' una vez que se populen los claims

-- ============================================
-- Nota sobre recursión RLS
-- ============================================
-- Las políticas RLS no pueden consultar la misma tabla a la que pertenecen
-- sin causar recursión infinita. Para consultas que necesiten verificar rol
-- desde profiles, usar:
--   1. auth.jwt()->>'role' (requiere popolare claims de JWT)
--   2. Funciones PostgreSQL con SECURITY DEFINER
--   3. Validación en capa de aplicación (enfoque actual de CineControl)
