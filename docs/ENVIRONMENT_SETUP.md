# CineControl — Configuración del Entorno

## Prerrequisitos

Antes de instalar dependencias, asegúrate de tener instalado:

- **Node.js** (LTS, v18 o superior)
- **npm** (v9 o superior)
- **Git** (v2 o superior)
- **Supabase CLI** (opcional, recomendado para migraciones y Edge Functions)

## Instalación

### 1. Clonar o preparar el repositorio

El proyecto se encuentra en `C:\Users\Master Games\Desktop\Cine_Taquilla`.

### 2. Instalar dependencias

```bash
cd C:\Users\Master Games\Desktop\Cine_Taquilla
npm install
```

### 3. Configurar variables de entorno

Copia el archivo de ejemplo:

```bash
cp .env.example .env
```

Edita `.env` y rellena:

```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

**Importante:** Nunca incluyas `SUPABASE_SERVICE_ROLE_KEY` en el frontend.

Si no tienes credenciales de Supabase aún, la aplicación arrancará en modo de configuración pendiente, mostrando un mensaje claro en la pantalla de configuración.

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

### 5. Ejecutar pruebas

```bash
# Pruebas unitarias (Vitest)
npm run test

# Pruebas end-to-end (Playwright)
npm run test:e2e
```

### 6. Verificar calidad

```bash
# TypeScript
npm run typecheck

# Lint
npm run lint

# Formato
npm run format:check

# Build
npm run build
```

## Sin credenciales de Supabase

La aplicación está diseñada para no fallar si faltan las variables de entorno. El módulo de Supabase exporta `isSupabaseConfigured()` que permite renderizar la interfaz en modo de solo lectura, mostrando `ConfigPendingPage` con instrucciones claras.

## Estructura de migraciones

Las migraciones SQL están en `supabase/migrations/`:

- `0001_initial_schema.sql` — Esquema inicial (tablas, índices, triggers)
- `0002_rls_policies.sql` — Políticas de Row Level Security

Para aplicarlas en Supabase:

```bash
npx supabase db push
```

O ejecútalas manualmente en el SQL Editor de Supabase.

---
*Documento de la FASE 1.*