import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadEnvConfig, validateEnvConfig } from '@/infrastructure/config/env';

const originalEnv = import.meta.env;

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  Object.assign(import.meta.env, originalEnv);
});

describe('loadEnvConfig', () => {
  it('debe retornar configuración con isConfigured false cuando faltan variables', () => {
    Object.assign(import.meta.env, {
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_ANON_KEY: '',
    });
    const config = loadEnvConfig();
    expect(config.isConfigured).toBe(false);
    expect(config.supabaseUrl).toBe('');
    expect(config.supabaseAnonKey).toBe('');
  });

  it('debe retornar configuración con isConfigured true cuando están presentes', () => {
    Object.assign(import.meta.env, {
      VITE_SUPABASE_URL: 'https://test.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'test-anon-key',
    });
    const config = loadEnvConfig();
    expect(config.isConfigured).toBe(true);
    expect(config.supabaseUrl).toBe('https://test.supabase.co');
    expect(config.supabaseAnonKey).toBe('test-anon-key');
  });
});

describe('validateEnvConfig', () => {
  it('debe reportar errores cuando faltan variables', () => {
    const config = { supabaseUrl: '', supabaseAnonKey: '', isConfigured: false };
    const result = validateEnvConfig(config);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('VITE_SUPABASE_URL no está definida');
    expect(result.errors).toContain('VITE_SUPABASE_ANON_KEY no está definida');
  });

  it('debe reportar válido cuando todas las variables están presentes', () => {
    const config = {
      supabaseUrl: 'https://test.supabase.co',
      supabaseAnonKey: 'test-anon-key',
      isConfigured: true,
    };
    const result = validateEnvConfig(config);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
});
