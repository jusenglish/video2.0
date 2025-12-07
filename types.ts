export interface GeneratedVideo {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  model: string;
  resolution: string;
  aspectRatio: string;
}

export enum GenerationStatus {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  POLLING = 'POLLING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export interface VideoConfig {
  aspectRatio: '16:9' | '9:16';
  resolution: '720p' | '1080p';
  model: string;
}

export interface ApiKeyStatus {
  hasKey: boolean;
  checking: boolean;
}