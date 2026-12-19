import { useState } from 'react';
import { Plus, Trash2, Edit3, XCircle, Search } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { useBranches } from '../hooks/useBranches';
import type {
  CreateBranchInput,
  UpdateBranchInput,
} from '@/application/shared/types/CinemaTypes';

export const BranchesPage = () => {
  const { branches, loading, error, refetch, createBranch, updateBranch, deleteBranch } =
    useBranches();

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<BranchDTO | null>(null);
  const [editingBranch, setEditingBranch] = useState<BranchDTO | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredBranches = branches.filter((b) =>
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreate = async (input: CreateBranchInput) => {
    await createBranch(input);
    setOpenCreate(false);
  };

  const handleUpdate = async (input: UpdateBranchInput) => {
    await updateBranch(input);
    setOpenEdit(false);
    setEditingBranch(null);
  };

  const handleDelete = async () => {
    if (!selectedBranch) {return;}
    setDeleteLoading(true);
    try {
      await deleteBranch(selectedBranch.id);
      setOpenDelete(false);
      setSelectedBranch(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <h1 className="section-title">Sedes</h1>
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
          <h1 className="section-title">Sedes</h1>
          <p className="section-subtitle">Gestión de sedes del cine</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setOpenCreate(true)}
            className="bg-cinema-primary hover:bg-cinema-primary/90"
          >
            <Plus size={18} /> Nueva sede
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
          >
            <Search size={16} /> Actualizar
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
            placeholder="Buscar por nombre o código..."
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
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Nombre</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Código</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Dirección</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase">Estado</th>
              <th className="pb-3 text-xs font-medium text-cinema-secondary uppercase text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredBranches.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-cinema-secondary">
                  No se encontraron sedes
                </td>
              </tr>
            ) : (
              filteredBranches.map((branch) => (
                <tr
                  key={branch.id}
                  className="border-b border-cinema-secondary/5 hover:bg-cinema-secondary/5 transition-colors"
                >
                  <td className="py-4 font-medium text-white">{branch.name}</td>
                  <td className="py-4 text-cinema-secondary">{branch.code}</td>
                  <td className="py-4 text-cinema-secondary">{branch.address || '-'}</td>
                  <td className="py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        branch.isActive
                          ? 'bg-cinema-success/10 text-cinema-success border border-cinema-success/20'
                          : 'bg-cinema-error/10 text-cinema-error border border-cinema-error/20'
                      }`}
                    >
                      {branch.isActive ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingBranch(branch);
                        setOpenEdit(true);
                      }}
                    >
                      <Edit3 size={16} /> Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedBranch(branch);
                        setOpenDelete(true);
                      }}
                    >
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
            <h3 className="text-lg font-bold">Nueva sede</h3>
            <Button variant="outline" size="sm" onClick={() => setOpenCreate(false)}>
              <XCircle size={18} />
            </Button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              void handleCreate({
                name: formData.get('name') as string,
                code: formData.get('code') as string,
                address: formData.get('address') as string || undefined,
              });
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Nombre</label>
              <Input name="name" placeholder="Sede Principal" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Código</label>
              <Input name="code" placeholder="TAR" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Dirección</label>
              <Input name="address" placeholder="Av. Ejemplo 123" />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setOpenCreate(false)}>
                Cancelar
              </Button>
              <Button type="submit">Crear sede</Button>
            </div>
          </form>
        </div>
      </div>

      <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm ${!openEdit ? 'hidden' : ''}`}>
        <div className="relative m-4 w-full max-w-md bg-background rounded-xl border border-input shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Editar sede</h3>
            <Button variant="outline" size="sm" onClick={() => setOpenEdit(false)}>
              <XCircle size={18} />
            </Button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editingBranch) {return;}
              const formData = new FormData(e.currentTarget);
              void handleUpdate({
                id: editingBranch.id,
                name: formData.get('name') as string,
                code: formData.get('code') as string,
                address: formData.get('address') as string || undefined,
                isActive: formData.get('is_active') === 'true',
              });
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="text-sm font-medium text-cinema-secondary">Nombre</label>
              {editingBranch && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-cinema-secondary">Nombre</label>
                    <Input name="name" defaultValue={editingBranch.name} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-cinema-secondary">Código</label>
                    <Input name="code" defaultValue={editingBranch.code} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-cinema-secondary">Dirección</label>
                    <Input name="address" defaultValue={editingBranch.address || ''} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-cinema-secondary flex items-center gap-2">
                      <input
                        type="checkbox"
                        name="is_active"
                        defaultChecked={editingBranch.isActive}
                        className="w-4 h-4 text-cinema-primary rounded border-cinema-secondary"
                      />
                      Activa
                    </label>
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setOpenEdit(false)}>
                Cancelar
              </Button>
              <Button type="submit">Guardar cambios</Button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={openDelete}
        onOpenChange={setOpenDelete}
        title="Eliminar sede"
        description={`¿Está seguro de que desea eliminar la sede "${selectedBranch?.name}"? Esta acción no se puede deshacer si hay registros asociados.`}
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        variant="destructive"
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </div>
  );
};

type BranchDTO = {
  id: string;
  name: string;
  code: string;
  address: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};
