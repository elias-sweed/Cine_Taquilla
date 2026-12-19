import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { homeRouteForRole } from '@/app/router/routes';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@/shared/validators/schema';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/components/ui/card';
import { useAuth } from '@/shared/hooks/useAuth';
import { Mail, Lock, Eye, EyeOff, Film } from 'lucide-react';
import { BouncingDots, SpinnerArc, TextShimmer } from '@/shared/components/animations';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn, session, isConfigured } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [welcome, setWelcome] = useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Tras autenticarse: ir a la pantalla de trabajo según el rol
  useEffect(() => {
    if (session?.isAuthenticated) {
      navigate(homeRouteForRole(session.role), { replace: true });
    }
  }, [session, navigate]);

  if (session?.isAuthenticated || welcome) {
    // Transición breve de bienvenida mientras la sesión se propaga
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cinema-dark">
        <div className="w-12 h-12 rounded-xl bg-cinema-primary flex items-center justify-center text-white cc-pop">
          <Film size={24} />
        </div>
        <TextShimmer text="CineControl" className="text-xl" />
        <p className="text-sm text-cinema-secondary">Preparando tu espacio de trabajo</p>
        <BouncingDots />
      </div>
    );
  }

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setError(null);
    try {
      await signIn(data.email, data.password);
      setWelcome(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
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
      <div className="w-full max-w-md cc-fade-up">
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-cinema-secondary" htmlFor="login-email">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-secondary" />
                  <Input
                    id="login-email"
                    {...form.register('email')}
                    type="email"
                    placeholder="correo@cine.com"
                    autoComplete="email"
                    className="h-12 pl-10 bg-cinema-dark border-cinema-secondary/50 text-white placeholder-cinema-secondary/50 focus:border-cinema-primary focus:ring-cinema-primary/20"
                  />
                </div>
                {form.formState.errors.email && (
                  <p className="text-xs text-cinema-error">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-cinema-secondary" htmlFor="login-password">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-secondary" />
                  <Input
                    id="login-password"
                    {...form.register('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="h-12 pl-10 bg-cinema-dark border-cinema-secondary/50 text-white placeholder-cinema-secondary/50 focus:border-cinema-primary focus:ring-cinema-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-cinema-secondary hover:text-white"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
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
                className="w-full h-12 bg-cinema-primary hover:bg-cinema-primary/90 text-white"
                disabled={loading}
              >
                {loading ? <SpinnerArc size={18} /> : 'Iniciar sesión'}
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
      </div>
    </div>
  );
};
