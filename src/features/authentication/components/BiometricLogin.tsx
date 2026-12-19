import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { routes } from '@/app/router/routes';
import { Fingerprint, ShieldCheck, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useToast } from '@/shared/components/ui/toast';

interface BiometricLoginProps {
  onSuccess: (userId: string) => void;
}

export const BiometricLogin = ({ onSuccess }: BiometricLoginProps) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useCallback(() => {
    const checkSupport = async () => {
      if (typeof window === 'undefined' || !window.PublicKeyCredential) {
        setSupported(false);
        return;
      }
      try {
        const isAvailable = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        setSupported(isAvailable);
      } catch {
        setSupported(false);
      }
    };
    checkSupport();
  }, []);

  const handleBiometricLogin = async () => {
    setLoading(true);
    setError(null);

    try {
      // Solicitar opciones de autenticación al servidor
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl) {
        throw new Error('Supabase no configurado');
      }

      const response = await fetch(`${supabaseUrl}/functions/v1/webauthn-authenticate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('sb-access-token') || ''}`,
        },
        body: JSON.stringify({ action: 'authentication_start' }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al iniciar autenticación biométrica');
      }

      const options = await response.json();

      // Convertir challenge de base64url a Uint8Array
      const challenge = base64urlToUint8Array(options.challenge);
      options.challenge = challenge;

      // Convertir allowCredentials IDs
      if (options.allowCredentials) {
        options.allowCredentials = options.allowCredentials.map((cred: any) => ({
          ...cred,
          id: base64urlToUint8Array(cred.id),
        }));
      }

      // Solicitar autenticación biométrica al dispositivo
      const credential = await (navigator.credentials as any).get({
        publicKey: options,
      });

      // Enviar respuesta al servidor para verificación
      const authResponse = await fetch(`${supabaseUrl}/functions/v1/webauthn-authenticate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('sb-access-token') || ''}`,
        },
        body: JSON.stringify({
          action: 'authentication_finish',
          credentialData: {
            id: credential.id,
            challenge: options.challenge,
            // En una implementación completa, se enviaría la firma completa
            // para verificación criptográfica del servidor
          },
        }),
      });

      if (!authResponse.ok) {
        const errorData = await authResponse.json();
        throw new Error(errorData.error || 'Verificación biométrica fallida');
      }

      const result = await authResponse.json();
      onSuccess(result.userId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de autenticación biométrica');
      showToast({
        type: 'error',
        title: 'Error biométrico',
        message: err instanceof Error ? err.message : 'Error desconocido',
      });
    } finally {
      setLoading(false);
    }
  };

  const base64urlToUint8Array = (str: string): Uint8Array => {
    const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    return new Uint8Array([...binary].map((c) => c.charCodeAt(0)));
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 p-6 border border-cinema-secondary/20 rounded-xl bg-cinema-card/50">
      {supported === null ? (
        <div className="flex items-center gap-2 text-xs text-cinema-secondary animate-pulse">
          <span className="w-2 h-2 rounded-full bg-cinema-secondary animate-pulse" />
          Verificando compatibilidad del dispositivo...
        </div>
      ) : supported === false ? (
        <div className="flex flex-col items-center gap-3 text-cinema-secondary">
          <AlertCircle className="w-8 h-8 text-cinema-warning" />
          <p className="text-sm">
            Tu dispositivo no es compatible con autenticación biométrica.
          </p>
          <p className="text-xs">
            Usa el inicio de sesión con correo y contraseña.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 text-xs text-cinema-secondary">
            <ShieldCheck className="w-4 h-4 text-cinema-success" />
            Autenticación biométrica disponible
          </div>
          <Button
            onClick={handleBiometricLogin}
            disabled={loading}
            className="w-full bg-cinema-primary hover:bg-cinema-primary/90 text-white"
          >
            <Fingerprint className="w-4 h-4 mr-2" />
            {loading ? 'Autenticando...' : 'Acceder con huella digital'}
          </Button>
          {error && (
            <div className="flex items-center gap-2 text-xs text-cinema-error">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}
        </>
      )}
    </div>
  );
};
