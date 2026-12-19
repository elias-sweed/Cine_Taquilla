import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { routes } from '@/app/router/routes';
import { User, ShieldCheck, Lock, Mail, Film, Ticket } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { useToast } from '@/shared/components/ui/toast';
import { useAuth } from '@/shared/hooks/useAuth';
import { BiometricSettings } from '@/features/authentication/components/BiometricSettings';

export const ProfilePage = () => {
  const { session, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate(routes.login);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error al cerrar sesión',
        message: err instanceof Error ? err.message : 'Error desconocido',
      });
    }
  };

  if (!session) {
    return null;
  }

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="section-title">Mi perfil</h1>
          <p className="section-subtitle">Configuración de cuenta y seguridad</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => void handleLogout()}>
            Cerrar sesión
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información de cuenta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-cinema-primary/20 flex items-center justify-center text-cinema-primary">
                  <User size={32} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{session.email}</h3>
                  <p className="text-sm text-cinema-secondary">
                    Usuario autenticado mediante Supabase Auth
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-cinema-secondary/5 border border-cinema-secondary/10">
                <div>
                  <p className="text-xs text-cinema-secondary uppercase tracking-wider">Rol</p>
                  <p className="font-medium text-white">
                    {session.role === 'ADMIN' ? 'Administrador' :
                     session.role === 'SUPERVISOR' ? 'Supervisor' :
                     session.role === 'TICKET_OPERATOR' ? 'Operador de boletería' :
                     'Operador de acceso'}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                    'bg-cinema-success/10 text-cinema-success border border-cinema-success/20'
                  }`}
                >
                  Activo
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sesión</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-cinema-secondary/5 border border-cinema-secondary/10">
                <div>
                  <p className="text-xs text-cinema-secondary uppercase tracking-wider">Estado</p>
                  <p className="font-medium text-white">Sesión activa</p>
                </div>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-cinema-success" />
                  <span className="text-xs text-cinema-success">En línea</span>
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Seguridad</CardTitle>
            </CardHeader>
            <CardContent>
              <BiometricSettings userId={session.userId} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
