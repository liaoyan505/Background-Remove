export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface ProcessingResult {
  originalUrl: string;
  processedUrl: string | null;
  mimeType: string;
}

export interface ErrorState {
  hasError: boolean;
  message: string;
}