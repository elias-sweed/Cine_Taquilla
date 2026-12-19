export interface OcrResult {
  rawText: string;
  confidence: number;
  provider: string;
  processedAt: Date;
}

export interface OcrProvider {
  extractText(imageFile: File | Blob): Promise<OcrResult>;
  isAvailable(): Promise<boolean>;
}
