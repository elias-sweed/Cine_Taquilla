/**
 * Extrae códigos de asiento de un texto libre del operador.
 * Ej: "F 5, f-6; H08" -> ["F5", "F6", "H8"]
 */
export const parseSeatsInput = (value: string): string[] => {
  const matches = value.match(/[A-Za-z]{1,2}\s?-?\s?\d{1,3}/g) ?? [];
  const normalized = matches.map((m) => {
    const clean = m.replace(/[\s-]/g, '').toUpperCase();
    const parts = /^([A-Z]{1,2})(\d{1,3})$/.exec(clean);
    return parts && parts[1] && parts[2] ? `${parts[1]}${Number(parts[2])}` : clean;
  });
  return [...new Set(normalized)];
};
