import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { routes } from '@/app/router/routes';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@/shared/validators/schema';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/components/ui/card';
import { useAuth } from '@/shared/hooks/useAuth';
import { Mail, Lock, Eye, EyeOff, ShieldCheck, Film } from 'lucide-react';
import { BiometricLogin } from './BiometricLogin';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn, session, isConfigured } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleBiometricSuccess = useCallback((userId: string) => {
    navigate(routes.dashboard);
  }, [navigate]);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Redirigir al dashboard si ya hay una sesión activa (después del render)
  useEffect(() => {
    if (session?.isAuthenticated) {
      navigate(routes.dashboard);
    }
  }, [session, navigate]);

  if (session?.isAuthenticated) {
    return null;
  }

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setError(null);
    try {
      await signIn(data.email, data.password);
      navigate(routes.dashboard);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al iniciar sesión'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cinema-dark">
        <Card className="w-full max-w-md bg-cinema-card border border-cinema-secondary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-white">CineControl</CardTitle>
            <p className="text-cinema-secondary text-sm">Configuración requerida</p>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-cinema-secondary">
              Supabase no está configurado. Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cinema-dark px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-cinema-primary flex items-center justify-center text-white mx-auto mb-4">
            <Film size={24} />
          </div>
          <h1 className="text-2xl font-bold text-white">CineControl</h1>
          <p className="text-cinema-secondary text-sm mt-2">
            Sistema de control de taquilla y asistencia
          </p>
        </div>

        <Card className="bg-cinema-card border border-cinema-secondary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-white text-xl">Iniciar sesión</CardTitle>
            <p className="text-cinema-secondary text-sm">
              Ingresa tus credenciales de acceso
            </p>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-cinema-error/10 border border-cinema-error/20 text-cinema-error text-sm">
                {error}
              </div>
            )}
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-sm font-medium text-cinema-secondary">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-secondary" />
                  <Input
                    {...form.register('email')}
                    type="email"
                    placeholder="correo@cine.com"
                    className="pl-10 bg-cinema-dark border-cinema-secondary/50 text-white placeholder-cinema-secondary/50 focus:border-cinema-primary focus:ring-cinema-primary/20"
                  />
                </div>
                {form.formState.errors.email && (
                  <p className="text-xs text-cinema-error">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-cinema-secondary">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-secondary" />
                  <Input
                    {...form.register('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="pl-10 bg-cinema-dark border-cinema-secondary/50 text-white placeholder-cinema-secondary/50 focus:border-cinema-primary focus:ring-cinema-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-cinema-secondary hover:text-white"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {form.formState.errors.password && (
                  <p className="text-xs text-cinema-error">
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full bg-cinema-primary hover:bg-cinema-primary/90 text-white"
                disabled={loading}
              >
                {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
              </Button>
            </form>
          </CardContent>
          <div className="p-4 border-t border-cinema-secondary/10 bg-cinema-card/50">
            <div className="flex items-center justify-between">
              <span className="text-xs text-cinema-secondary">
                ¿No tienes una cuenta? Contacta al administrador.
              </span>
            </div>
          </div>
        </Card>

        <div className="mt-8">
          <div className="relative flex items-center justify-center">
            <div className="flex-1 border-t border-cinema-secondary/20"></div>
            <span className="px-4 text-xs font-medium text-cinema-secondary bg-cinema-dark">
              O acceder con
            </span>
            <div className="flex-1 border-t border-cinema-secondary/20"></div>
          </div>
          <div className="mt-4">
            <BiometricLogin onSuccess={handleBiometricSuccess} />
          </div>
        </div>
      </div>
    </div>
  );
};
