import { AlertTriangle } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/components/ui/card';

export const ConfigPendingPage = () => {
  return (
    <div className="max-w-2xl mx-auto py-12">
      <Card>
        <CardHeader className="flex flex-row items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-cinema-warning" />
          <CardTitle className="flex-1">Configuración pendiente</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">
            CineControl requiere configurar la conexión a Supabase antes de
            poder operar.
          </p>
          <div className="bg-cinema-dark/5 rounded-lg p-4 text-sm font-mono text-cinema-secondary mb-4">
            1. Copia <code>.env.example</code> a <code>.env</code><br />
            2. Rellena <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code><br />
            3. Reinicia el servidor de desarrollo
          </div>
          <p className="text-cinema-secondary text-sm">
            Mientras tanto, la aplicación puede explorarse en modo de solo
            lectura. Las operaciones que requieran base de datos no estarán
            disponibles.
          </p>
          <div className="flex gap-2">
            <Button variant="outline">Ver documentación</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
