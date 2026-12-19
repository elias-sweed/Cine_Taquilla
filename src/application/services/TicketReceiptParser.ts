/**
 * Parser de texto OCR de comprobantes de compra de entradas.
 * Lógica pura y determinista: no inventa datos, solo extrae lo que
 * realmente aparece en el texto y reporta advertencias cuando falta algo.
 *
 * Soporta los formatos reales del cine:
 *  - App online (CineStar): CÓDIGO, BUTACAS SALA NN, fecha con mes abreviado,
 *    hora 12h con am/pm, CANTIDAD (N).
 *  - Correo online: etiquetas Película/Sala/Fecha ISO/Butaca/Hora/CÓDIGO.
 *  - Ticket físico (TumiSoft): fecha/hora de impresión + fecha/hora de FUNCIÓN,
 *    HORA DE INICIO, RESERVAS.
 */

export interface ParsedReceipt {
  movieTitle: string | null;
  roomNumber: string | null;
  showDate: string | null; // yyyy-mm-dd
  showTime: string | null; // HH:mm (24h)
  seats: string[];
  externalCode: string | null;
  ticketNumber: string | null;
  customerName: string | null;
  quantity: number | null;
  confidence: number; // 0..1 según campos realmente detectados
  warnings: string[];
}

const MONTHS: Record<string, number> = {
  enero: 1, ene: 1,
  febrero: 2, feb: 2,
  marzo: 3, mar: 3,
  abril: 4, abr: 4,
  mayo: 5, may: 5,
  junio: 6, jun: 6,
  julio: 7, jul: 7,
  agosto: 8, ago: 8,
  septiembre: 9, setiembre: 9, sep: 9, set: 9, sept: 9,
  octubre: 10, oct: 10,
  noviembre: 11, nov: 11,
  diciembre: 12, dic: 12,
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

// ============================================
// Número de ticket y código de compra
// ============================================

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

// ============================================
// Película
// ============================================

const MOVIE_STOPWORDS = [
  'CINE', 'CINEMARK', 'CINESTAR', 'MULTICINES', 'TUMISOFT', 'BOLETA', 'ELECTRONICA',
  'ELECTRÓNICA', 'COMPROBANTE', 'RESUMEN', 'COMPRA', 'TOTAL', 'TICKET', 'BUTACAS',
  'SALA', 'FECHA', 'HORA', 'CANTIDAD', 'RESERVAS', 'DURACION', 'DURACIÓN', 'INICIO',
  'SUCURSAL', 'TARAPOTO', 'ADULTO', 'PAGO', 'YAPE', 'GRACIAS', 'VENTA',
  'REPRESENTACION', 'REPRESENTACIÓN', 'AUTORIZADO', 'RESOLUCION', 'RESOLUCIÓN',
  'MOSTRAR', 'BOLETERIA', 'BOLETERÍA', 'CHOCOLATERIA', 'CHOCOLATERÍA', 'CONSULTE',
  'ATENDIDO', 'DOCUMENTO', 'MULTICINE',
];

const looksLikeMovieLine = (line: string): boolean => {
  const trimmed = line.trim();
  if (trimmed.length < 6) {
    return false;
  }
  const upper = trimmed.toUpperCase();
  if (upper !== trimmed) {
    return false; // solo líneas en mayúsculas
  }
  if (/[:$%@]|S\/|https?/i.test(trimmed)) {
    return false;
  }
  // dígitos solo permitidos dentro de paréntesis (clasificación "(R)", "(DOB)")
  if (/\d/.test(trimmed.replace(/\([^)]*\)/g, ''))) {
    return false;
  }
  const words = trimmed
    .replace(/[()]/g, ' ')
    .split(/\s+/)
    .filter((w) => /[A-ZÁÉÍÓÚÑ]{3,}/i.test(w));
  if (words.length < 2) {
    return false;
  }
  if (MOVIE_STOPWORDS.some((stop) => upper.includes(stop))) {
    return false;
  }
  return true;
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
  // Sin etiqueta: heurística conservadora (solo no inventar si no hay nada claro)
  const candidates = lines.filter(looksLikeMovieLine);
  if (candidates.length === 0) {
    return null;
  }
  candidates.sort((a, b) => b.length - a.length);
  return cleanValue(candidates[0] ?? '').slice(0, 80);
};

// ============================================
// Sala
// ============================================

const extractRoom = (lines: string[]): string | null => {
  for (const line of lines) {
    const labeled = /(?:sala|room|auditorio)\s*[:-]?\s*([A-Z]?\s*\d{1,2}|[A-Z]{1,3})/i.exec(line);
    if (labeled && labeled[1]) {
      return labeled[1].replace(/\s+/g, '').toUpperCase();
    }
    // Ticket físico: "16/12/26-MIE:FUNCION(00:01) 01"
    const funcion = /funci[oó]n\s*\([^)]*\)\s*(\d{1,2})\b/i.exec(line);
    if (funcion && funcion[1]) {
      return funcion[1];
    }
  }
  return null;
};

// ============================================
// Fecha (prioriza la fecha de la FUNCIÓN sobre fechas de impresión)
// ============================================

interface Candidate {
  value: string;
  score: number;
}

const DATE_KEYWORDS = /fecha|funci[oó]n|horario|inicio|show/;

const extractDate = (text: string): string | null => {
  const candidates: Candidate[] = [];

  for (const line of text.split('\n')) {
    const labeled = DATE_KEYWORDS.test(line.toLowerCase());
    let match: RegExpExecArray | null;

    const isoRe = /(\d{4})-(\d{2})-(\d{2})/g;
    while ((match = isoRe.exec(line)) !== null) {
      const y = Number(match[1]);
      const m = Number(match[2]);
      const d = Number(match[3]);
      if (isValidDate(y, m, d)) {
        candidates.push({ value: `${y}-${pad2(m)}-${pad2(d)}`, score: labeled ? 4 : 3 });
      }
    }

    const numericRe = /(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/g;
    while ((match = numericRe.exec(line)) !== null) {
      const a = Number(match[1]);
      const b = Number(match[2]);
      let year = Number(match[3]);
      if (year < 100) {
        year += 2000;
      }
      // Convención es-PE: dd/mm; si el "día" no es válido, probar mm/dd
      let day = a;
      let month = b;
      if (!isValidDate(year, month, day) && isValidDate(year, day, month)) {
        day = b;
        month = a;
      }
      if (isValidDate(year, month, day)) {
        candidates.push({ value: `${year}-${pad2(month)}-${pad2(day)}`, score: labeled ? 3 : 1 });
      }
    }

    const namedRe = /(\d{1,2})\s*(?:de\s+)?([a-záéíóúñ]{3,10})\.?,?\s*(?:de\s+|del\s+)?(\d{4})/gi;
    while ((match = namedRe.exec(line)) !== null) {
      const month = MONTHS[(match[2] ?? '').toLowerCase()];
      const day = Number(match[1]);
      const year = Number(match[3]);
      if (month && isValidDate(year, month, day)) {
        candidates.push({ value: `${year}-${pad2(month)}-${pad2(day)}`, score: labeled ? 4 : 2 });
      }
    }
  }

  if (candidates.length === 0) {
    return null;
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.value ?? null;
};

// ============================================
// Hora (prioriza HORA DE INICIO / FUNCION, soporta 12h am/pm)
// ============================================

const extractTime = (text: string): string | null => {
  const candidates: Candidate[] = [];

  for (const line of text.split('\n')) {
    const lower = line.toLowerCase();
    // "HORA DE INICIO" es la fuente más fiable en tickets físicos
    const score = /inicio/.test(lower) ? 4 : /hora|funci[oó]n|show/.test(lower) ? 3 : 1;
    const timeRe = /(\d{1,2}):(\d{2})(?::(\d{2}))?\s*:?\s*([ap])?\.?\s*m?\.?/gi;
    let match: RegExpExecArray | null;
    while ((match = timeRe.exec(line)) !== null) {
      let h = Number(match[1]);
      const m = Number(match[2]);
      const meridiem = (match[4] ?? '').toLowerCase();
      if (h > 23 || m > 59) {
        continue;
      }
      if (meridiem === 'p' && h < 12) {
        h += 12;
      } else if (meridiem === 'a' && h === 12) {
        h = 0;
      }
      candidates.push({
        value: `${pad2(h)}:${pad2(m)}`,
        score: meridiem ? Math.max(score, 3) : score,
      });
    }
  }

  if (candidates.length === 0) {
    return null;
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.value ?? null;
};

// ============================================
// Asientos
// ============================================

const SEAT_TOKEN_RE = /([A-Z]{1,2})\s?[-.]?\s?(\d{1,3})/gi;

/** Solo confusiones OCR inequívocas; lo dudoso se descarta para revisión manual. */
const OCR_DIGIT_MAP: Record<string, string> = { O: '0', I: '1', L: '1' };

const normalizeSeatToken = (letters: string, digits: string): string | null => {
  let row = letters.toUpperCase();
  let tail = digits.toUpperCase();
  // "HO9" -> fila H + "O9" -> H9 (fila de una letra es lo habitual)
  if (row.length === 2) {
    const mapped = OCR_DIGIT_MAP[row[1] ?? ''];
    if (mapped) {
      tail = mapped + tail;
      row = row[0] ?? row;
    }
  }
  const numeric = [...tail].map((ch) => OCR_DIGIT_MAP[ch] ?? ch).join('');
  if (!/^\d{1,3}$/.test(numeric)) {
    return null;
  }
  return `${row}${Number(numeric)}`;
};

const extractSeats = (lines: string[]): string[] => {
  const seats = new Set<string>();
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    const labeled = /(?:asientos?|butacas?|reservas?|seats?|ubicaci[oó]n(?:es)?)\s*[:-]?\s*(.*)/i.exec(line);
    if (!labeled) {
      continue;
    }
    let captured = labeled[1] ?? '';
    // Etiqueta sola en la línea: los valores suelen estar en la siguiente
    if (!captured.trim() && i + 1 < lines.length) {
      captured = lines[i + 1] ?? '';
    }
    // "BUTACAS SALA 01: B03,B04" -> quitar el prefijo de sala
    captured = captured.replace(/sala\s*\d+/gi, ' ');
    let token: RegExpExecArray | null;
    SEAT_TOKEN_RE.lastIndex = 0;
    while ((token = SEAT_TOKEN_RE.exec(captured)) !== null) {
      if (token[1] && token[2]) {
        const seat = normalizeSeatToken(token[1], token[2]);
        if (seat) {
          seats.add(seat);
        }
      }
    }
  }
  return [...seats];
};

// ============================================
// Cliente y cantidad
// ============================================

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

const extractQuantity = (text: string, seats: string[]): number | null => {
  const patterns = [
    /cantidad[^\d]{0,15}\(?(\d{1,3})\)?/i,
    /(?:total(?:\s+de\s+(?:entradas|boletos|asientos))?|entradas|boletos)\s*[:-]?\s*\(?(\d{1,3})\)?/i,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match && match[1]) {
      const qty = Number(match[1]);
      if (qty > 0 && qty <= 50) {
        return qty;
      }
    }
  }
  return seats.length > 0 ? seats.length : null;
};

// ============================================
// Parser principal
// ============================================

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
  const quantity = extractQuantity(text, seats);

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
