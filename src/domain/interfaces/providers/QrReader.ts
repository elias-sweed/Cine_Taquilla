export interface QrReader {
  read(imageFile: File | Blob): Promise<string | null>;
  isAvailable(): Promise<boolean>;
}
