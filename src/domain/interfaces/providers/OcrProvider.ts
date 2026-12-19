export interface OcrProgress {
  /** Estado reportado por el motor OCR (ej. "recognizing text"). */
  status: string;
  /** Progreso real 0..1, solo si el motor lo reporta. */
  progress: number;
}

export interface OcrResult {
  rawText: string;
  confidence: number;
  provider: string;
  processedAt: Date;
}

export interface OcrProvider {
  extractText(
    imageFile: File | Blob,
    onProgress?: (progress: OcrProgress) => void
  ): Promise<OcrResult>;
  isAvailable(): Promise<boolean>;
}
