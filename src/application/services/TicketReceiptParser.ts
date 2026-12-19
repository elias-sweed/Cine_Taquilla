/**
 * Parser de texto OCR de comprobantes de compra de entradas.
 * Lógica pura y determinista: no inventa datos, solo extrae lo que
 * realmente aparece en el texto y reporta advertencias cuando falta algo.
 */

export interface ParsedReceipt {
  movieTitle: string | null;
  roomNumber: string | null;
  showDate: string | null; // yyyy-mm-dd
  showTime: string | null; // HH:mm
  seats: string[];
  externalCode: string | null;
  ticketNumber: string | null;
  customerName: string | null;
  quantity: number | null;
  confidence: number; // 0..1 según campos realmente detectados
  warnings: string[];
}

const MONTHS: Record<string, number> = {
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6,
  julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10,
  noviembre: 11, diciembre: 12,
};

const pad2 = (n: number): string => String(n).padStart(2, '0');

const isValidDate = (y: number, m: number, d: number): boolean =>
  y >= 2000 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31;

const cleanValue = (value: string): string =>
  value.replace(/[*|_=~]+/g, ' ').replace(/\s{2,}/g, ' ').trim();

const firstMatch = (text: string, patterns: RegExp[]): RegExpExecArray | null => {
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match) {
      return match;
    }
  }
  return null;
};

const TICKET_NUMBER_RE = /\b(\d{2})-([A-Z0-9]{3,5})-(\d{4,6})\b/;

const extractTicketNumber = (text: string): string | null => {
  const match = TICKET_NUMBER_RE.exec(text);
  return match ? match[0] : null;
};

const extractExternalCode = (text: string, ticketNumber: string | null): string | null => {
  const STOPWORDS = new Set(['ONLINE', 'PHYSICAL', 'COMPRA', 'PEDIDO', 'ORDEN', 'RESERVA', 'TICKET', 'ENTRADA', 'ENTRADAS']);
  const labeled = firstMatch(text, [
    /c[oó]digo\s*(?:de\s*)?(?:compra|pedido|orden|reserva)?\s*[:-]\s*([A-Z0-9][A-Z0-9-]{4,})/i,
    /(?:pedido|orden|reserva|compra)\s*(?:n[°º]?|#)?\s*[:-]\s*([A-Z0-9][A-Z0-9-]{4,})/i,
  ]);
  if (labeled && labeled[1]) {
    const code = labeled[1].replace(/[^A-Za-z0-9-]/g, '').toUpperCase();
    if (!STOPWORDS.has(code)) {
      return code;
    }
  }
  // Patrón de código opaco típico del QR de compra (ej. WP09I-------)
  const generic = /\b([A-Z0-9]{4,8}-{2,}[A-Z0-9-]*)\b/.exec(text);
  if (generic && generic[1] && generic[1] !== ticketNumber) {
    return generic[1];
  }
  return null;
};

const extractMovie = (lines: string[]): string | null => {
  for (const line of lines) {
    const match = /(?:pel[ií]cula|t[ií]tulo|film|movie)\s*[:-]?\s*(.+)/i.exec(line);
    if (match && match[1]) {
      const value = cleanValue(match[1]);
      if (value.length >= 2) {
        return value.slice(0, 80);
      }
    }
  }
  return null;
};

const extractRoom = (lines: string[]): string | null => {
  for (const line of lines) {
    const match = /(?:sala|room|auditorio)\s*[:-]?\s*([A-Z]?\s*\d{1,2}|[A-Z]{1,3})/i.exec(line);
    if (match && match[1]) {
      return match[1].replace(/\s+/g, '').toUpperCase();
    }
  }
  return null;
};

const extractDate = (text: string): string | null => {
  const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (iso && iso[1] && iso[2] && iso[3]) {
    const [y, m, d] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
    if (isValidDate(y, m, d)) {
      return `${y}-${pad2(m)}-${pad2(d)}`;
    }
  }
  const numeric = /(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/.exec(text);
  if (numeric && numeric[1] && numeric[2] && numeric[3]) {
    const a = Number(numeric[1]);
    const b = Number(numeric[2]);
    let year = Number(numeric[3]);
    if (year < 100) {
      year += 2000;
    }
    // Convención es-PE: primero día, luego mes
    const day = a;
    const month = b;
    if (isValidDate(year, month, day)) {
      return `${year}-${pad2(month)}-${pad2(day)}`;
    }
  }
  const named = /(\d{1,2})\s+de\s+([a-záéíóúñ]+)\s+(?:de\s+|del\s+)?(\d{4})/i.exec(text);
  if (named && named[1] && named[2] && named[3]) {
    const month = MONTHS[named[2].toLowerCase()];
    if (month) {
      const day = Number(named[1]);
      const year = Number(named[3]);
      if (isValidDate(year, month, day)) {
        return `${year}-${pad2(month)}-${pad2(day)}`;
      }
    }
  }
  return null;
};

const extractTime = (text: string): string | null => {
  const regex = /(\d{1,2}):(\d{2})(?::\d{2})?/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      return `${pad2(h)}:${pad2(m)}`;
    }
  }
  return null;
};

const SEAT_TOKEN_RE = /([A-Z]{1,2})\s?[-.]?\s?(\d{1,3})/gi;

const extractSeats = (lines: string[]): string[] => {
  const seats = new Set<string>();
  for (const line of lines) {
    const labeled = /(?:asientos?|butacas?|seats?|ubicaci[oó]n(?:es)?)\s*[:-]?\s*(.+)/i.exec(line);
    if (!labeled || !labeled[1]) {
      continue;
    }
    let token: RegExpExecArray | null;
    SEAT_TOKEN_RE.lastIndex = 0;
    while ((token = SEAT_TOKEN_RE.exec(labeled[1])) !== null) {
      if (token[1] && token[2]) {
        seats.add(`${token[1].toUpperCase()}${Number(token[2])}`);
      }
    }
  }
  return [...seats];
};

const extractCustomerName = (lines: string[]): string | null => {
  for (const line of lines) {
    const match = /(?:cliente|nombre(?:\s+del\s+cliente)?|señor(?:a)?|sr\.?|sra\.?)\s*[:-]?\s*(.+)/i.exec(line);
    if (match && match[1]) {
      const value = cleanValue(match[1]);
      if (value.length >= 3 && !/^\d+$/.test(value)) {
        return value.slice(0, 80);
      }
    }
  }
  return null;
};

const extractQuantity = (lines: string[], seats: string[]): number | null => {
  for (const line of lines) {
    const match = /(?:total(?:\s+de\s+(?:entradas|boletos|asientos))?|entradas|boletos|cantidad)\s*[:-]?\s*(\d{1,3})/i.exec(line);
    if (match && match[1]) {
      const qty = Number(match[1]);
      if (qty > 0 && qty <= 50) {
        return qty;
      }
    }
  }
  return seats.length > 0 ? seats.length : null;
};

export const parseTicketReceipt = (rawText: string): ParsedReceipt => {
  const text = (rawText ?? '').replace(/\r/g, '');
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const ticketNumber = extractTicketNumber(text);
  const externalCode = extractExternalCode(text, ticketNumber);
  const movieTitle = extractMovie(lines);
  const roomNumber = extractRoom(lines);
  const showDate = extractDate(text);
  const showTime = extractTime(text);
  const seats = extractSeats(lines);
  const customerName = extractCustomerName(lines);
  const quantity = extractQuantity(lines, seats);

  const warnings: string[] = [];
  if (!movieTitle) {
    warnings.push('No se detectó la película.');
  }
  if (!roomNumber) {
    warnings.push('No se detectó la sala.');
  }
  if (!showDate) {
    warnings.push('No se detectó la fecha de la función.');
  }
  if (!showTime) {
    warnings.push('No se detectó la hora de la función.');
  }
  if (!externalCode && !ticketNumber) {
    warnings.push('No se detectó código de compra ni número de ticket.');
  }
  if (seats.length === 0) {
    warnings.push('No se detectaron asientos.');
  }
  if (quantity !== null && seats.length > 0 && quantity !== seats.length) {
    warnings.push(`La cantidad (${quantity}) no coincide con los asientos detectados (${seats.length}).`);
  }

  const keyFields = [
    movieTitle !== null,
    roomNumber !== null,
    showDate !== null,
    showTime !== null,
    seats.length > 0 || externalCode !== null || ticketNumber !== null,
  ];
  const found = keyFields.filter(Boolean).length;
  const confidence = Math.round((found / keyFields.length) * 100) / 100;

  return {
    movieTitle,
    roomNumber,
    showDate,
    showTime,
    seats,
    externalCode,
    ticketNumber,
    customerName,
    quantity,
    confidence,
    warnings,
  };
};
