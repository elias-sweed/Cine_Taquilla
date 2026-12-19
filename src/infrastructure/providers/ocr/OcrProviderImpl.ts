import type { OcrProvider, OcrResult } from '../../../../domain/interfaces/providers/OcrProvider';

export class OcrProviderImpl implements OcrProvider {
  private readonly providerName = 'local-stub';

  async extractText(imageFile: File | Blob): Promise<OcrResult> {
    // Implementación stub para FASE 1.
    // En FASE 3 se integrará Tesseract.js o proveedor externo.
    return {
      rawText: '',
      confidence: 0,
      provider: this.providerName,
      processedAt: new Date(),
    };
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }
}
