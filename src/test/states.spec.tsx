import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingState } from '@/shared/components/states/LoadingState';
import { EmptyState } from '@/shared/components/states/EmptyState';
import { ErrorState } from '@/shared/components/states/ErrorState';
import { SuccessFeedback } from '@/shared/components/states/SuccessFeedback';

describe('LoadingState', () => {
  it('debe renderizar mensaje de carga por defecto', () => {
    render(<LoadingState />);
    expect(screen.getByText('Cargando...')).toBeInTheDocument();
  });

  it('debe renderizar mensaje personalizado', () => {
    render(<LoadingState message="Procesando imágenes..." />);
    expect(screen.getByText('Procesando imágenes...')).toBeInTheDocument();
  });
});

describe('EmptyState', () => {
  it('debe renderizar título y descripción', () => {
    render(<EmptyState title="Sin datos" description="No hay registros disponibles" />);
    expect(screen.getByText('Sin datos')).toBeInTheDocument();
    expect(screen.getByText('No hay registros disponibles')).toBeInTheDocument();
  });
});

describe('ErrorState', () => {
  it('debe renderizar título y mensaje de error', () => {
    render(<ErrorState title="Error" message="Algo salió mal" />);
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Algo salió mal')).toBeInTheDocument();
  });

  it('debe ejecutar callback de reintento', () => {
    const handleRetry = vi.fn();
    render(<ErrorState title="Error" message="Falló" onRetry={handleRetry} />);
    const button = screen.getByText('Reintentar');
    button.click();
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });
});

describe('SuccessFeedback', () => {
  it('debe renderizar mensaje de éxito', () => {
    render(<SuccessFeedback title="Operación exitosa" message="Todo completado" />);
    expect(screen.getByText('Operación exitosa')).toBeInTheDocument();
    expect(screen.getByText('Todo completado')).toBeInTheDocument();
  });
});
