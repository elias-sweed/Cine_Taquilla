// @vitest-environment node
/**
 * Prueba de integración REAL: OCR (tesseract.js) sobre las imágenes de
 * assets_ejemplo y parseo del texto resultante.
 *
 * No se ejecuta en el suite normal porque descarga los datos de idioma
 * y tarda decenas de segundos. Ejecutar con:
 *
 *   RUN_OCR_SAMPLES=1 npx vitest run src/test/ocr-samples.spec.ts --timeout 300000
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { parseTicketReceipt } from '@/application/services/TicketReceiptParser';

const RUN = Boolean(process.env.RUN_OCR_SAMPLES);
const SAMPLES_DIR = path.resolve(__dirname, '../../assets_ejemplo');

const ocrImage = async (fileName: string): Promise<string> => {
  const tesseract = (await import('tesseract.js')) as unknown as {
    recognize(
      image: Buffer,
      lang: string,
      options?: { logger?: (m: { status: string; progress: number }) => void }
    ): Promise<{ data: { text: string; confidence: number } }>;
  };
  const filePath = path.join(SAMPLES_DIR, fileName);
  const buffer = fs.readFileSync(filePath);
  const result = await tesseract.recognize(buffer, 'spa');
  // eslint-disable-next-line no-console
  console.log(`RAW OCR ${fileName}:\n${result.data.text}\n--- fin ${fileName} ---`);
  return result.data.text;
};

describe.skipIf(!RUN)('OCR real sobre comprobantes de ejemplo', () => {
  it('ejemplo 1 (app online): foto en ángulo extremo, se degrada sin romper', async () => {
    const text = await ocrImage('1.jpg');
    const parsed = parseTicketReceipt(text);
    // eslint-disable-next-line no-console
    console.log('EJEMPLO 1 OCR:', JSON.stringify(parsed, null, 2));
    // La foto está tomada en perspectiva: el OCR no puede leerla.
    // Lo importante es que el flujo no se rompa y pida revisión humana.
    expect(parsed.warnings.length).toBeGreaterThan(0);
    expect(parsed.confidence).toBeLessThanOrEqual(1);
  }, 180000);

  it('ejemplo 2 (correo online): extrae película, fecha, hora y cliente', async () => {
    const text = await ocrImage('2.jpg');
    const parsed = parseTicketReceipt(text);
    // eslint-disable-next-line no-console
    console.log('EJEMPLO 2 OCR:', JSON.stringify(parsed, null, 2));
    expect(parsed.movieTitle).toMatch(/AVENGERS/i);
    expect(parsed.showDate).toBe('2026-12-18');
    expect(parsed.showTime).toBe('18:10');
    expect(parsed.customerName).toMatch(/Angie Romero/i);
  }, 180000);

  it('ejemplo 3 (ticket físico): prefiere fecha/hora de la función sobre la impresión', async () => {
    const text = await ocrImage('3.jpeg');
    const parsed = parseTicketReceipt(text);
    // eslint-disable-next-line no-console
    console.log('EJEMPLO 3 OCR:', JSON.stringify(parsed, null, 2));
    expect(parsed.ticketNumber).toBe('03-B511-30851');
    // No debe tomar la fecha de impresión
    expect(parsed.showDate).toBe('2026-12-16');
    // HORA DE INICIO gana a la hora mal leída dentro de FUNCION(...)
    expect(parsed.showTime).toBe('00:01');
  }, 180000);
});
