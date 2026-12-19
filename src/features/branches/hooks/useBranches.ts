import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@/shared/components/ui/toast';
import { isSupabaseConfigured } from '@/infrastructure/supabase/client';
import { SupabaseBranchRepository } from '@/infrastructure/repositories/supabase/SupabaseBranchRepository';
import type { BranchRow } from '@/infrastructure/repositories/supabase/SupabaseBranchRepository';
import type {
  BranchDTO,
  CreateBranchInput,
  UpdateBranchInput,
} from '@/application/shared/types/CinemaTypes';

interface UseBranchesReturn {
  branches: BranchDTO[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createBranch: (input: CreateBranchInput) => Promise<void>;
  updateBranch: (input: UpdateBranchInput) => Promise<void>;
  deleteBranch: (id: string) => Promise<void>;
}

export function useBranches(): UseBranchesReturn {
  const { showToast } = useToast();
  const [branches, setBranches] = useState<BranchDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const repo = new SupabaseBranchRepository();

  const loadBranches = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await repo.getAll();
      setBranches(data.map(mapRowToBranchDTO));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar sedes');
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron cargar las sedes',
      });
    } finally {
      setLoading(false);
    }
  }, [repo, showToast]);

  useEffect(() => {
    void loadBranches();
  }, [loadBranches]);

  const createBranch = useCallback(async (input: CreateBranchInput): Promise<void> => {
    if (!input.name || !input.code) {
      showToast({
        type: 'error',
        title: 'Campos requeridos',
        message: 'Nombre y código son obligatorios',
      });
      return;
    }

    try {
      await repo.create({
        name: input.name,
        code: input.code,
        address: input.address ?? undefined,
      });
      await loadBranches();
      showToast({
        type: 'success',
        title: 'Sede creada',
        message: 'La sede se registró correctamente',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error al crear',
        message: err instanceof Error ? err.message : 'Error desconocido',
      });
    }
  }, [repo, loadBranches, showToast]);

  const updateBranch = useCallback(async (input: UpdateBranchInput): Promise<void> => {
    try {
      await repo.update(input.id, {
        name: input.name,
        code: input.code,
        address: input.address ?? undefined,
        is_active: input.isActive,
      });
      await loadBranches();
      showToast({
        type: 'success',
        title: 'Sede actualizada',
        message: 'Los cambios se guardaron correctamente',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error al actualizar',
        message: err instanceof Error ? err.message : 'Error desconocido',
      });
    }
  }, [repo, loadBranches, showToast]);

  const deleteBranch = useCallback(async (id: string): Promise<void> => {
    try {
      await repo.delete(id);
      await loadBranches();
      showToast({
        type: 'success',
        title: 'Sede eliminada',
        message: 'La sede se eliminó correctamente',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error al eliminar',
        message: err instanceof Error ? err.message : 'Error desconocido',
      });
    }
  }, [repo, loadBranches, showToast]);

  const refetch = useCallback(async () => {
    void loadBranches();
  }, [loadBranches]);

  return {
    branches,
    loading,
    error,
    refetch,
    createBranch,
    updateBranch,
    deleteBranch,
  };
}

const mapRowToBranchDTO = (row: BranchRow): BranchDTO => ({
  id: row.id,
  name: row.name,
  code: row.code,
  address: row.address ?? null,
  isActive: row.is_active ?? true,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});
