import { useState, useEffect } from 'react';
import { Fingerprint, AlertCircle, CheckCircle, Trash2 } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useToast } from '@/shared/components/ui/toast';
import { getSupabaseClient, isSupabaseConfigured } from '@/infrastructure/supabase/client';

interface BiometricSettingsProps {
  userId: string;
}

interface StoredCredential {
  id: string;
  name?: string;
  device_type?: string;
  last_used_at?: string | null;
}

interface RegistrationOptions {
  challenge: string | Uint8Array;
  user: { id: string | Uint8Array; [key: string]: unknown };
  [key: string]: unknown;
}

export const BiometricSettings = ({ userId }: BiometricSettingsProps) => {
  const { showToast } = useToast();
  const [credentials, setCredentials] = useState<StoredCredential[]>([]);
  const [loading, setLoading] = useState(true);
  const [configuring, setConfiguring] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.PublicKeyCredential) {
      setSupported(false);
      return;
    }
    window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
      .then(setSupported)
      .catch(() => setSupported(false));
  }, [userId]);

  useEffect(() => {
    loadCredentials();
  }, [userId]);

  const loadCredentials = async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('webauthn_credentials')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) {throw error;}
      setCredentials(data ?? []);
    } catch {
      setCredentials([]);
    } finally {
      setLoading(false);
    }
  };

  const handleConfigure = async () => {
    setConfiguring(true);
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const response = await fetch(`${supabaseUrl}/functions/v1/webauthn-register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('sb-access-token') || ''}`,
        },
        body: JSON.stringify({ action: 'registration_start', userId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al iniciar registro');
      }

      const options = (await response.json()) as RegistrationOptions;

      // Convertir challenge
      const challenge = base64urlToUint8Array(options.challenge as string);
      options.challenge = challenge;
      options.user.id = base64urlToUint8Array(options.user.id as string);

      // Solicitar creación de credencial biométrica
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const credential = await (navigator.credentials as any).create({
        publicKey: options,
      });
      /* eslint-enable @typescript-eslint/no-explicit-any */

      // Enviar al servidor para almacenar la clave pública
      const finishResponse = await fetch(`${supabaseUrl}/functions/v1/webauthn-register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('sb-access-token') || ''}`,
        },
        body: JSON.stringify({
          action: 'registration_finish',
          credentialData: {
            id: credential.id,
            name: `Dispositivo ${new Date().toLocaleDateString('es-PE')}`,
            publicKey: credential.response.publicKey,
            deviceType: 'platform',
            counter: 0,
          },
        }),
      });

      if (!finishResponse.ok) {
        const errorData = await finishResponse.json();
        throw new Error(errorData.error || 'Error al completar registro');
      }

      await loadCredentials();
      setConfiguring(false);
      showToast({
        type: 'success',
        title: 'Biométrica configurada',
        message: 'El acceso biométrico se configuró correctamente',
      });
    } catch (err) {
      setConfiguring(false);
      showToast({
        type: 'error',
        title: 'Error de configuración',
        message: err instanceof Error ? err.message : 'Error desconocido',
      });
    }
  };

  const handleRemove = async (credentialId: string) => {
    if (!confirm('¿Está seguro de que desea eliminar esta credencial biométrica?')) {return;}

    if (!isSupabaseConfigured()) {return;}

    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('webauthn_credentials')
        .delete()
        .eq('id', credentialId);
      if (error) {throw error;}
      await loadCredentials();
      showToast({
        type: 'success',
        title: 'Credencial eliminada',
        message: 'La credencial biométrica se eliminó correctamente',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error al eliminar',
        message: err instanceof Error ? err.message : 'Error desconocido',
      });
    }
  };

  const base64urlToUint8Array = (str: string): Uint8Array => {
    const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    return new Uint8Array([...binary].map((c) => c.charCodeAt(0)));
  };

  const deviceTypeLabels: Record<string, string> = {
    touch_id: 'Touch ID',
    windows_hello: 'Windows Hello',
    fingerprint: 'Huella digital',
    security_key: 'Llave de seguridad',
    other: 'Dispositivo',
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <div className="w-8 h-8 animate-pulse bg-cinema-secondary/10 rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-white">Acceso biométrico</h3>
        <p className="text-sm text-cinema-secondary">
          Configura huella digital, Windows Hello o Touch ID para acceder rápidamente sin contraseña.
        </p>
      </div>

      {supported === null ? (
        <div className="flex items-center gap-2 text-xs text-cinema-secondary animate-pulse">
          <span className="w-2 h-2 rounded-full bg-cinema-secondary animate-pulse" />
          Verificando dispositivo...
        </div>
      ) : supported === false ? (
        <div className="p-4 rounded-lg bg-cinema-warning/10 border border-cinema-warning/20 text-cinema-warning text-sm">
          <AlertCircle className="w-4 h-4 mr-2" />
          Tu dispositivo no es compatible con autenticación biométrica.
        </div>
      ) : credentials.length === 0 ? (
        <div className="bg-background rounded-xl border border-input p-6 text-center">
          <Fingerprint className="w-12 h-12 mx-auto text-cinema-secondary mb-4" />
          <h3 className="font-medium text-white">Sin credenciales configuradas</h3>
          <p className="text-sm text-cinema-secondary mb-6">
            Configura el acceso biométrico para iniciar sesión rápidamente.
          </p>
          <Button
            onClick={handleConfigure}
            disabled={configuring}
            className="w-full bg-cinema-primary hover:bg-cinema-primary/90"
          >
            {configuring ? 'Configurando...' : 'Activar acceso biométrico'}
          </Button>
        </div>
      ) : (
        <>
          <h3 className="font-medium text-white">Dispositivos registrados</h3>
          <div className="space-y-3">
            {credentials.map((cred) => (
              <div key={cred.id} className="flex items-center justify-between p-4 rounded-lg bg-background border border-input">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-cinema-primary/10 flex items-center justify-center text-cinema-primary">
                    <Fingerprint size={18} />
                  </div>
                  <div>
                    <h4 className="font-medium text-white">{cred.name}</h4>
                    <p className="text-xs text-cinema-secondary">
                      {deviceTypeLabels[cred.device_type ?? ''] || cred.device_type || 'Dispositivo'} •
                      {cred.last_used_at ? new Date(cred.last_used_at).toLocaleDateString('es-PE') : 'Nunca usado'}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRemove(cred.id)}
                  className="text-cinema-error hover:bg-cinema-error/5"
                >
                  <Trash2 size={16} /> Eliminar
                </Button>
              </div>
            ))}
          </div>
          <div className="mt-4 p-4 rounded-lg bg-cinema-success/10 border border-cinema-success/20 text-cinema-success text-sm">
            <CheckCircle className="w-4 h-4 mr-2" />
            El acceso biométrico está activo para este usuario.
          </div>
        </>
      )}
    </div>
  );
};
