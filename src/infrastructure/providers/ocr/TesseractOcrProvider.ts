import type {
  OcrProvider,
  OcrProgress,
  OcrResult,
} from '../../../domain/interfaces/providers/OcrProvider';

interface TesseractLoggerMessage {
  status: string;
  progress: number;
}

interface TesseractRecognizeResult {
  data: {
    text: string;
    confidence: number;
  };
}

interface TesseractModule {
  recognize(
    image: File | Blob,
    lang: string,
    options?: { logger?: (message: TesseractLoggerMessage) => void }
  ): Promise<TesseractRecognizeResult>;
}

/**
 * Carga tesseract.js en runtime mediante import dinámico.
 * Vite lo separa en un chunk diferido: solo se descarga cuando se usa OCR.
 * Si el módulo no está disponible en runtime, se reporta no disponible
 * y la aplicación sigue funcionando con revisión manual.
 */
const loadTesseract = async (): Promise<TesseractModule | null> => {
  try {
    const mod = (await import('tesseract.js')) as unknown as {
      recognize?: TesseractModule['recognize'];
      default?: TesseractModule;
    };
    if (typeof mod.recognize === 'function') {
      return mod as unknown as TesseractModule;
    }
    if (mod.default && typeof mod.default.recognize === 'function') {
      return mod.default;
    }
    return null;
  } catch {
    return null;
  }
};

export class TesseractOcrProvider implements OcrProvider {
  private modulePromise: Promise<TesseractModule | null> | null = null;

  private load(): Promise<TesseractModule | null> {
    if (!this.modulePromise) {
      this.modulePromise = loadTesseract();
    }
    return this.modulePromise;
  }

  async isAvailable(): Promise<boolean> {
    return (await this.load()) !== null;
  }

  async extractText(
    imageFile: File | Blob,
    onProgress?: (progress: OcrProgress) => void
  ): Promise<OcrResult> {
    const tesseract = await this.load();
    if (!tesseract) {
      throw new Error(
        'OCR no disponible. Instala tesseract.js o realiza la revisión manual.'
      );
    }

    const result = await tesseract.recognize(imageFile, 'spa', {
      logger: (message) => {
        onProgress?.({
          status: message.status,
          progress: typeof message.progress === 'number' ? message.progress : 0,
        });
      },
    });

    return {
      rawText: result.data.text ?? '',
      confidence: Math.round(result.data.confidence ?? 0),
      provider: 'tesseract.js',
      processedAt: new Date(),
    };
  }
}
