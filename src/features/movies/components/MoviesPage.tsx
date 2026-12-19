import { useState, useCallback, useEffect } from 'react';
import { Plus, Trash2, Edit3, XCircle, Search } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { useToast } from '@/shared/components/ui/toast';
import { SupabaseMovieRepository } from '@/infrastructure/repositories/supabase/SupabaseMovieRepository';
import type { MovieRow } from '@/infrastructure/repositories/supabase/SupabaseMovieRepository';
import { isSupabaseConfigured } from '@/infrastructure/supabase/client';

export const MoviesPage = () => {
  const { showToast } = useToast();
  const [movies, setMovies] = useState<MovieRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<MovieRow | null>(null);
  const [editingMovie, setEditingMovie] = useState<MovieRow | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const repo = new SupabaseMovieRepository();

  const loadMovies = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await repo.getAll();
      setMovies(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar películas');
      showToast({ type: 'error', title: 'Error', message: 'No se pudieron cargar las películas' });
    } finally {
      setLoading(false);
    }
  }, [repo, showToast]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const originalTitle = formData.get('original_title') as string || null;
    const durationMinutes = formData.get('duration_minutes') ? parseInt(formData.get('duration_minutes') as string, 10) : null;
    const classification = formData.get('classification') as string || null;

    if (!title) {
      showToast({ type: 'error', title: 'Campo requerido', message: 'El título es obligatorio' });
      return;
    }

    setFormLoading(true);
    try {
      await repo.create({ title, original_title: originalTitle || undefined, duration_minutes: durationMinutes, classification: classification || undefined });
      setOpenCreate(false);
      await loadMovies();
      showToast({ type: 'success', title: 'Película creada', message: 'La película se registró correctamente' });
    } catch (err) {
      showToast({ type: 'error', title: 'Error al crear', message: err instanceof Error ? err.message : 'Error desconocido' });
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingMovie) {return;}

    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const originalTitle = formData.get('original_title') as string || null;
    const durationMinutes = formData.get('duration_minutes') ? parseInt(formData.get('duration_minutes') as string, 10) : null;
    const classification = formData.get('classification') as string || null;
    const isActive = formData.get('is_active') === 'true';

    setFormLoading(true);
    try {
      await repo.update(editingMovie.id, { title, original_title: originalTitle || undefined, duration_minutes: durationMinutes, classification: classification || undefined, is_active: isActive });
      setOpenEdit(false);
      setEditingMovie(null);
      await loadMovies();
      showToast({ type: 'success', title: 'Película actualizada', message: 'Los cambios se guardaron correctamente' });
    } catch (err) {
      showToast({ type: 'error', title: 'Error al actualizar', message: err instanceof Error ? err.message : 'Error desconocido' });
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedMovie) {return;}
    setDeleteLoading(true);
    try {
      await repo.delete(selectedMovie.id);
      setOpenDelete(false);
      setSelectedMovie(null);
      await loadMovies();
      showToast({ type: 'success', title: 'Película eliminada', message: 'La película se eliminó correctamente' });
    } catch (err) {
      showToast({ type: 'error', title: 'Error al eliminar', message: err instanceof Error ? err.message : 'Error desconocido' });
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredMovies = movies.filter((m) =>
    m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (m.original_title && m.original_title.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="page-container">
        <h1 className="section-title">Películas</h1>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 animate-pulse bg-cinema-secondary/10 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="section-title">Películas</h1>
          <p className="section-subtitle">Gestión de cartelera</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setOpenCreate(true)} className="bg-cinema-primary hover:bg-cinema-primary/90">
            <Plus size={18} /> Nueva película
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-cinema-error/10 border border-cinema-error/20 text-cinema-error text-sm">
          {error}
        </div>
      )}

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-secondary" />
          <Input
            placeholder="Buscar por título..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-cinema-secondary/10">
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Título</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Título original</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Duración</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Clasificación</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Estado</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredMovies.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-cinema-secondary">
                  No se encontraron películas
                </td>
              </tr>
            ) : (
              filteredMovies.map((movie) => (
                <tr key={movie.id} className="border-b border-cinema-secondary/5 hover:bg-cinema-secondary/5 transition-colors">
                  <td className="py-4 font-medium text-white">{movie.title}</td>
                  <td className="py-4 text-cinema-secondary">{movie.original_title || '-'}</td>
                  <td className="py-4 text-cinema-secondary">{movie.duration_minutes ? movie.duration_minutes + ' min' : '-'}</td>
                  <td className="py-4 text-cinema-secondary">{movie.classification || '-'}</td>
                  <td className="py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        movie.is_active
                          ? 'bg-cinema-success/10 text-cinema-success border border-cinema-success/20'
                          : 'bg-cinema-error/10 text-cinema-error border border-cinema-error/20'
                      }`}
                    >
                      {movie.is_active ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <Button variant="outline" size="sm" onClick={() => { setEditingMovie(movie); setOpenEdit(true); }}>
                      <Edit3 size={16} /> Editar
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => { setSelectedMovie(movie); setOpenDelete(true); }}>
                      <Trash2 size={16} /> Eliminar
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" aria-hidden={!openCreate}>
        <div className="relative m-4 w-full max-w-md bg-background rounded-xl border border-input shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Nueva película</h3>
            <Button variant="outline" size="sm" onClick={() => setOpenCreate(false)}><XCircle size={18} /></Button>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Título</label>
              <Input name="title" placeholder="AVENGERS DOOMSDAY" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Título original</label>
              <Input name="original_title" placeholder="Avengers: Doomsday" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Duración (minutos)</label>
              <Input name="duration_minutes" type="number" placeholder="180" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Clasificación</label>
              <Input name="classification" placeholder="(R), (DOB), etc." />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setOpenCreate(false)} disabled={formLoading}>Cancelar</Button>
              <Button type="submit" disabled={formLoading}>{formLoading ? 'Guardando...' : 'Crear película'}</Button>
            </div>
          </form>
        </div>
      </div>

      <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm ${!openEdit ? 'hidden' : ''}`}>
        <div className="relative m-4 w-full max-w-md bg-background rounded-xl border border-input shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Editar película</h3>
            <Button variant="outline" size="sm" onClick={() => setOpenEdit(false)}><XCircle size={18} /></Button>
          </div>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Título</label>
              <Input name="title" defaultValue={editingMovie?.title} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Título original</label>
              <Input name="original_title" defaultValue={editingMovie?.original_title || ''} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Duración (minutos)</label>
              <Input name="duration_minutes" type="number" defaultValue={editingMovie?.duration_minutes || ''} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Clasificación</label>
              <Input name="classification" defaultValue={editingMovie?.classification || ''} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary flex items-center gap-2">
                <input type="checkbox" name="is_active" defaultChecked={editingMovie?.is_active} className="w-4 h-4 text-cinema-primary rounded border-cinema-secondary" />
                Activa
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setOpenEdit(false)} disabled={formLoading}>Cancelar</Button>
              <Button type="submit" disabled={formLoading}>{formLoading ? 'Guardando...' : 'Guardar cambios'}</Button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={openDelete}
        onOpenChange={setOpenDelete}
        title="Eliminar película"
        description={`¿Está seguro de que desea eliminar la película "${selectedMovie?.title}"? No se puede eliminar si tiene funciones asociadas.`}
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        variant="destructive"
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </div>
  );
};
