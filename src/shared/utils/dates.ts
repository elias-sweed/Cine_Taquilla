const pad2 = (n: number): string => String(n).padStart(2, '0');

/** Fecha local de hoy en formato yyyy-mm-dd (sin desfase UTC). */
export const todayLocalIsoDate = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
};

/** Rango ISO [inicio, fin) del día local, para filtrar timestamps en Supabase. */
export const dayRangeIso = (dateStr: string): { startIso: string; endIso: string } => {
  const start = new Date(`${dateStr}T00:00:00`);
  const end = new Date(`${dateStr}T00:00:00`);
  end.setDate(end.getDate() + 1);
  return { startIso: start.toISOString(), endIso: end.toISOString() };
};

export const formatTime = (value: string | null | undefined): string => {
  if (!value) {
    return '';
  }
  return value.length > 5 ? value.slice(0, 5) : value;
};
