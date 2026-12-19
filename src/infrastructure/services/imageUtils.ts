/**
 * Utilidades de imagen para la importación de comprobantes.
 * El hash SHA-256 permite detectar duplicados sin guardar la imagen completa.
 */

export const sha256Hex = async (file: File | Blob): Promise<string> => {
  const buffer = await file.arrayBuffer();
  if (!globalThis.crypto?.subtle) {
    throw new Error('WebCrypto no está disponible en este entorno');
  }
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};

const readAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('No se pudo leer la imagen'));
    reader.readAsDataURL(file);
  });

/**
 * Convierte la imagen a una miniatura JPEG (data URL) para mostrarla en la
 * revisión sin guardar la fotografía original completa.
 */
export const toThumbnailDataUrl = async (file: File, maxSize = 900): Promise<string> => {
  try {
    if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') {
      return await readAsDataUrl(file);
    }
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      return await readAsDataUrl(file);
    }
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    return canvas.toDataURL('image/jpeg', 0.72);
  } catch {
    return readAsDataUrl(file);
  }
};
