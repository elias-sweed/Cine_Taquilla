import { useState, useCallback, useEffect } from 'react';
import { Plus, Trash2, Edit3, XCircle, Search } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { useToast } from '@/shared/components/ui/toast';
import { SupabaseRoomRepository } from '@/infrastructure/repositories/supabase/SupabaseRoomRepository';
import type { RoomRow } from '@/infrastructure/repositories/supabase/SupabaseRoomRepository';
import { isSupabaseConfigured } from '@/infrastructure/supabase/client';

export const RoomsPage = () => {
  const { showToast } = useToast();
  const [rooms, setRooms] = useState<RoomRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<RoomRow | null>(null);
  const [editingRoom, setEditingRoom] = useState<RoomRow | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const repo = new SupabaseRoomRepository();

  const loadRooms = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await repo.getAll();
      setRooms(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar salas');
      showToast({ type: 'error', title: 'Error', message: 'No se pudieron cargar las salas' });
    } finally {
      setLoading(false);
    }
  }, [repo, showToast]);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const branchId = formData.get('branch_id') as string;
    const number = formData.get('number') as string;
    const name = formData.get('name') as string || null;
    const capacity = parseInt(formData.get('capacity') as string, 10);

    if (!branchId || !number || !capacity || capacity <= 0) {
      showToast({ type: 'error', title: 'Campos requeridos', message: 'Sede, número y capacidad son obligatorios' });
      return;
    }

    setFormLoading(true);
    try {
      await repo.create({ branch_id: branchId, number, name: name || undefined, capacity });
      setOpenCreate(false);
      await loadRooms();
      showToast({ type: 'success', title: 'Sala creada', message: 'La sala se registró correctamente' });
    } catch (err) {
      showToast({ type: 'error', title: 'Error al crear', message: err instanceof Error ? err.message : 'Error desconocido' });
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingRoom) {return;}

    const formData = new FormData(e.currentTarget);
    const branchId = formData.get('branch_id') as string;
    const number = formData.get('number') as string;
    const name = formData.get('name') as string || null;
    const capacity = parseInt(formData.get('capacity') as string, 10);
    const isActive = formData.get('is_active') === 'true';

    setFormLoading(true);
    try {
      await repo.update(editingRoom.id, { branch_id: branchId, number, name: name || undefined, capacity, is_active: isActive });
      setOpenEdit(false);
      setEditingRoom(null);
      await loadRooms();
      showToast({ type: 'success', title: 'Sala actualizada', message: 'Los cambios se guardaron correctamente' });
    } catch (err) {
      showToast({ type: 'error', title: 'Error al actualizar', message: err instanceof Error ? err.message : 'Error desconocido' });
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedRoom) {return;}
    setDeleteLoading(true);
    try {
      await repo.delete(selectedRoom.id);
      setOpenDelete(false);
      setSelectedRoom(null);
      await loadRooms();
      showToast({ type: 'success', title: 'Sala eliminada', message: 'La sala se eliminó correctamente' });
    } catch (err) {
      showToast({ type: 'error', title: 'Error al eliminar', message: err instanceof Error ? err.message : 'Error desconocido' });
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredRooms = rooms.filter((r) =>
    r.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.name && r.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (r.branches?.name && r.branches.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="page-container">
        <h1 className="section-title">Salas</h1>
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
          <h1 className="section-title">Salas</h1>
          <p className="section-subtitle">Gestión de salas de cine</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setOpenCreate(true)} className="bg-cinema-primary hover:bg-cinema-primary/90">
            <Plus size={18} /> Nueva sala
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
            placeholder="Buscar por número, nombre o sede..."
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
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Sede</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Número</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Nombre</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Capacidad</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Estado</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredRooms.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-cinema-secondary">
                  No se encontraron salas
                </td>
              </tr>
            ) : (
              filteredRooms.map((room) => (
                <tr key={room.id} className="border-b border-cinema-secondary/5 hover:bg-cinema-secondary/5 transition-colors">
                  <td className="py-4 text-cinema-secondary">{room.branches?.name || '-'}</td>
                  <td className="py-4 font-medium text-white">{room.number}</td>
                  <td className="py-4 text-cinema-secondary">{room.name || '-'}</td>
                  <td className="py-4 text-cinema-secondary">{room.capacity}</td>
                  <td className="py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        room.is_active
                          ? 'bg-cinema-success/10 text-cinema-success border border-cinema-success/20'
                          : 'bg-cinema-error/10 text-cinema-error border border-cinema-error/20'
                      }`}
                    >
                      {room.is_active ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <Button variant="outline" size="sm" onClick={() => { setEditingRoom(room); setOpenEdit(true); }}>
                      <Edit3 size={16} /> Editar
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => { setSelectedRoom(room); setOpenDelete(true); }}>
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
            <h3 className="text-lg font-bold">Nueva sala</h3>
            <Button variant="outline" size="sm" onClick={() => setOpenCreate(false)}><XCircle size={18} /></Button>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Sede</label>
              <Input name="branch_id" placeholder="Seleccionar sede" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Número</label>
              <Input name="number" placeholder="01" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Nombre</label>
              <Input name="name" placeholder="Sala Principal" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Capacidad</label>
              <Input name="capacity" type="number" placeholder="100" required />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setOpenCreate(false)} disabled={formLoading}>Cancelar</Button>
              <Button type="submit" disabled={formLoading}>{formLoading ? 'Guardando...' : 'Crear sala'}</Button>
            </div>
          </form>
        </div>
      </div>

      <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm ${!openEdit ? 'hidden' : ''}`}>
        <div className="relative m-4 w-full max-w-md bg-background rounded-xl border border-input shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Editar sala</h3>
            <Button variant="outline" size="sm" onClick={() => setOpenEdit(false)}><XCircle size={18} /></Button>
          </div>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Sede</label>
              <Input name="branch_id" defaultValue={editingRoom?.branch_id} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Número</label>
              <Input name="number" defaultValue={editingRoom?.number} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Nombre</label>
              <Input name="name" defaultValue={editingRoom?.name || ''} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Capacidad</label>
              <Input name="capacity" type="number" defaultValue={editingRoom?.capacity} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary flex items-center gap-2">
                <input type="checkbox" name="is_active" defaultChecked={editingRoom?.is_active} className="w-4 h-4 text-cinema-primary rounded border-cinema-secondary" />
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
        title="Eliminar sala"
        description={`¿Está seguro de que desea eliminar la sala "${selectedRoom?.number}"? No se puede eliminar si tiene funciones asociadas.`}
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        variant="destructive"
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </div>
  );
};
