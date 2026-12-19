import { useState, useCallback, useEffect } from 'react';
import { Plus, Trash2, Edit3, XCircle, Search, Calendar, Film as FilmIcon, Layout as LayoutIcon } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { useToast } from '@/shared/components/ui/toast';
import { useAuth } from '@/shared/hooks/useAuth';
import { isSupabaseConfigured } from '@/infrastructure/supabase/client';
import { SupabaseShowtimeRepository } from '@/infrastructure/repositories/supabase/SupabaseShowtimeRepository';
import { SupabaseMovieRepository } from '@/infrastructure/repositories/supabase/SupabaseMovieRepository';
import type { MovieRow } from '@/infrastructure/repositories/supabase/SupabaseMovieRepository';
import type { ShowtimeDTO } from '@/application/shared/types/CinemaTypes';

export const ShowtimesPage = () => {
  const { showToast } = useToast();
  const { session } = useAuth();
  const [showtimes, setShowtimes] = useState<ShowtimeDTO[]>([]);
  const [movies, setMovies] = useState<MovieRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedShowtime, setSelectedShowtime] = useState<ShowtimeDTO | null>(null);
  const [editingShowtime, setEditingShowtime] = useState<ShowtimeDTO | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterRoom, setFilterRoom] = useState('');
  const [filterMovie, setFilterMovie] = useState('');

  const showtimeRepo = new SupabaseShowtimeRepository();
  const movieRepo = new SupabaseMovieRepository();

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [showtimesData, moviesData] = await Promise.all([
        showtimeRepo.getAll(),
        movieRepo.getAll(),
      ]);
      setShowtimes(showtimesData);
      setMovies(moviesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar funciones');
      showToast({ type: 'error', title: 'Error', message: 'No se pudieron cargar las funciones' });
    } finally {
      setLoading(false);
    }
  }, [showtimeRepo, movieRepo, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const movieId = formData.get('movie_id') as string;
    const roomId = formData.get('room_id') as string;
    const showDate = formData.get('show_date') as string;
    const showTime = formData.get('show_time') as string;

    if (!movieId || !roomId || !showDate || !showTime) {
      showToast({ type: 'error', title: 'Campos requeridos', message: 'Todos los campos son obligatorios' });
      return;
    }

    const movie = movies.find((m) => m.id === movieId);
    const durationMinutes = movie?.duration_minutes || 60;

    setFormLoading(true);
    try {
      const conflict = await showtimeRepo.checkOverlap(roomId, showDate, showTime, durationMinutes);
      if (conflict.hasConflict) {
        showToast({
          type: 'error',
          title: 'Conflicto de horario',
          message: `Ya existe una función en esta sala el ${showDate} a las ${conflict.conflictingShowtime?.showTime}`,
        });
        return;
      }

      await showtimeRepo.create(
        {
          movieId,
          roomId,
          showDate,
          showTime,
        },
        session?.userId ?? ''
      );
      setOpenCreate(false);
      await loadData();
      showToast({ type: 'success', title: 'Función creada', message: 'La función se programó correctamente' });
    } catch (err) {
      showToast({ type: 'error', title: 'Error al crear', message: err instanceof Error ? err.message : 'Error desconocido' });
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingShowtime) {return;}

    const formData = new FormData(e.currentTarget);
    const movieId = formData.get('movie_id') as string;
    const roomId = formData.get('room_id') as string;
    const showDate = formData.get('show_date') as string;
    const showTime = formData.get('show_time') as string;

    setFormLoading(true);
    try {
      const movie = movies.find((m) => m.id === movieId);
      const durationMinutes = movie?.duration_minutes || 60;

      const conflict = await showtimeRepo.checkOverlap(roomId, showDate, showTime, durationMinutes, editingShowtime.id);
      if (conflict.hasConflict) {
        showToast({
          type: 'error',
          title: 'Conflicto de horario',
          message: `Ya existe una función en esta sala el ${showDate} a las ${conflict.conflictingShowtime?.showTime}`,
        });
        return;
      }

      await showtimeRepo.update({
        id: editingShowtime.id,
        movieId,
        roomId,
        showDate,
        showTime,
      });
      setOpenEdit(false);
      setEditingShowtime(null);
      await loadData();
      showToast({ type: 'success', title: 'Función actualizada', message: 'Los cambios se guardaron correctamente' });
    } catch (err) {
      showToast({ type: 'error', title: 'Error al actualizar', message: err instanceof Error ? err.message : 'Error desconocido' });
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedShowtime) {return;}
    setDeleteLoading(true);
    try {
      await showtimeRepo.delete(selectedShowtime.id);
      setOpenDelete(false);
      setSelectedShowtime(null);
      await loadData();
      showToast({ type: 'success', title: 'Función eliminada', message: 'La función se eliminó correctamente' });
    } catch (err) {
      showToast({ type: 'error', title: 'Error al eliminar', message: err instanceof Error ? err.message : 'Error desconocido' });
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredShowtimes = showtimes.filter((s) => {
    const matchDate = !filterDate || s.showDate === filterDate;
    const matchRoom = !filterRoom || (s.roomNumber ?? '').toLowerCase().includes(filterRoom.toLowerCase());
    const matchMovie = !filterMovie || (s.movieTitle ?? '').toLowerCase().includes(filterMovie.toLowerCase());
    const matchSearch =
      (s.movieTitle ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.roomNumber ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchDate && matchRoom && matchMovie && matchSearch;
  });

  if (loading) {
    return (
      <div className="page-container">
        <h1 className="section-title">Funciones</h1>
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
          <h1 className="section-title">Funciones</h1>
          <p className="section-subtitle">Programación de funciones de cine</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setOpenCreate(true)} className="bg-cinema-primary hover:bg-cinema-primary/90">
            <Plus size={18} /> Nueva función
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-cinema-error/10 border border-cinema-error/20 text-cinema-error text-sm">
          {error}
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-secondary" />
          <Input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="relative">
          <LayoutIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-secondary" />
          <Input
            placeholder="Sala..."
            value={filterRoom}
            onChange={(e) => setFilterRoom(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="relative">
          <FilmIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-secondary" />
          <Input
            placeholder="Película..."
            value={filterMovie}
            onChange={(e) => setFilterMovie(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cinema-secondary" />
          <Input
            placeholder="Buscar..."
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
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Película</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Sala</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Fecha</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Hora inicio</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Hora fin</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Estado</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredShowtimes.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-cinema-secondary">
                  No se encontraron funciones
                </td>
              </tr>
            ) : (
              filteredShowtimes.map((s) => (
                <tr key={s.id} className="border-b border-cinema-secondary/5 hover:bg-cinema-secondary/5 transition-colors">
                  <td className="py-4 font-medium text-white">{s.movieTitle || '-'}</td>
                  <td className="py-4 text-cinema-secondary">{s.roomNumber || '-'}</td>
                  <td className="py-4 text-cinema-secondary">{s.showDate}</td>
                  <td className="py-4 text-cinema-secondary">{s.showTime}</td>
                  <td className="py-4 text-cinema-secondary">{s.endTime || '-'}</td>
                  <td className="py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        s.isActive
                          ? 'bg-cinema-success/10 text-cinema-success border border-cinema-success/20'
                          : 'bg-cinema-error/10 text-cinema-error border border-cinema-error/20'
                      }`}
                    >
                      {s.isActive ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <Button variant="outline" size="sm" onClick={() => { setEditingShowtime(s); setOpenEdit(true); }}>
                      <Edit3 size={16} /> Editar
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => { setSelectedShowtime(s); setOpenDelete(true); }}>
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
            <h3 className="text-lg font-bold">Nueva función</h3>
            <Button variant="outline" size="sm" onClick={() => setOpenCreate(false)}><XCircle size={18} /></Button>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Película</label>
              <Input name="movie_id" placeholder="Seleccionar película" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Sala</label>
              <Input name="room_id" placeholder="Seleccionar sala" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Fecha de función</label>
              <Input name="show_date" type="date" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Hora de inicio</label>
              <Input name="show_time" type="time" required />
            </div>
            <p className="text-xs text-cinema-secondary">
              La hora de finalización se calcula automáticamente según la duración de la película.
            </p>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setOpenCreate(false)} disabled={formLoading}>Cancelar</Button>
              <Button type="submit" disabled={formLoading}>{formLoading ? 'Guardando...' : 'Crear función'}</Button>
            </div>
          </form>
        </div>
      </div>

      <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm ${!openEdit ? 'hidden' : ''}`}>
        <div className="relative m-4 w-full max-w-md bg-background rounded-xl border border-input shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Editar función</h3>
            <Button variant="outline" size="sm" onClick={() => setOpenEdit(false)}><XCircle size={18} /></Button>
          </div>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Película</label>
              <Input name="movie_id" defaultValue={editingShowtime?.movieId} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Sala</label>
              <Input name="room_id" defaultValue={editingShowtime?.roomId} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Fecha de función</label>
              <Input name="show_date" type="date" defaultValue={editingShowtime?.showDate} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Hora de inicio</label>
              <Input name="show_time" type="time" defaultValue={editingShowtime?.showTime} required />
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
        title="Eliminar función"
        description={`¿Está seguro de que desea eliminar la función "${selectedShowtime?.movieTitle}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        variant="destructive"
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </div>
  );
};