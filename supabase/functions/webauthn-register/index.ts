/**
 * CineControl - WebAuthn Registration Edge Function
 *
 * Este Edge Function maneja el inicio del registro de credenciales WebAuthn.
 * El flujo es:
 * 1. Cliente solicita opciones de registro
 * 2. Servidor genera challenge y devuelve opciones públicas
 * 3. Cliente crea credencial (huella digital, Windows Hello, Touch ID, etc.)
 * 4. Cliente envía el resultado al servidor para verificación y almacenamiento
 *
 * IMPORTANTE: Nunca se almacenan datos biométricos, solo la clave pública criptográfica.
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const RP_ID = Deno.env.get('WEBAUTHN_RP_ID') || 'localhost';
const RP_NAME = 'CineControl';
const ORIGIN = Deno.env.get('WEBAUTHN_ORIGIN') || 'http://localhost:5173';

serve(async (req) => {
  // CORS headers
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': ORIGIN,
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      },
    });
  }

  try {
    const { action, userId, credentialData } = await req.json();

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verificar autenticación del usuario
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ORIGIN },
      });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Usuario no autenticado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ORIGIN },
      });
    }

    if (action === 'registration_start') {
      // Generar challenge aleatorio
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      // Obtener información del usuario
      const { data: profile } = await supabase
        .from('profiles')
        .select('email, full_name')
        .eq('id', user.id)
        .single();

      const registrationOptions = {
        challenge: btoa(String.fromCharCode(...challenge)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
        rp: {
          id: RP_ID,
          name: RP_NAME,
        },
        user: {
          id: btoa(String.fromCharCode(...new Uint8Array([...user.id.match(/[\da-f]{2}/gi).map((h) => parseInt(h, 16))]))),
          name: user.email || '',
          displayName: profile?.full_name || user.email || '',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 }, // ES256
          { type: 'public-key', alg: -257 }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'preferred',
        },
        timeout: 60000,
        excludeCredentials: [],
      };

      // Guardar challenge temporalmente para verificación posterior
      await supabase
        .from('webauthn_challenges')
        .upsert({
          user_id: user.id,
          challenge: registrationOptions.challenge,
          type: 'registration',
          expires_at: new Date(Date.now() + 60000).toISOString(),
        });

      return new Response(JSON.stringify(registrationOptions), {
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ORIGIN },
      });
    }

    if (action === 'registration_finish') {
      if (!credentialData) {
        return new Response(JSON.stringify({ error: 'Datos de credencial requeridos' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ORIGIN },
        });
      }

      // Verificar challenge, origen, y firma
      // Implementar verificación criptográfica completa aquí

      // Almacenar credencial pública
      const { error: insertError } = await supabase
        .from('webauthn_credentials')
        .insert({
          user_id: user.id,
          name: credentialData.name || 'Dispositivo',
          credential_id: credentialData.id,
          public_key: credentialData.publicKey,
          device_type: credentialData.deviceType || 'other',
          counter: credentialData.counter || 0,
        });

      if (insertError) throw insertError;

      return new Response(JSON.stringify({ success: true }), {
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ORIGIN },
      });
    }

    return new Response(JSON.stringify({ error: 'Acción no reconocida' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ORIGIN },
    });
  } catch (err) {
    console.error('WebAuthn error:', err);
    return new Response(JSON.stringify({ error: 'Error interno del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ORIGIN },
    });
  }
});
