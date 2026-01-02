export type AppView = 
  | 'chat' 
  | 'live' 
  | 'creation' 
  | 'analysis' 
  | 'business' 
  | 'video' 
  | 'kernel'
  | 'converter';

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  thinking?: string;
  groundingUrls?: Array<{ uri: string; title: string }>;
  images?: string[];
}

export enum AspectRatio {
  SQUARE = "1:1",
  PORTRAIT_2_3 = "2:3",
  LANDSCAPE_3_2 = "3:2",
  PORTRAIT_3_4 = "3:4",
  LANDSCAPE_4_3 = "4:3",
  PORTRAIT_9_16 = "9:16",
  LANDSCAPE_16_9 = "16:9",
  WIDESCREEN_21_9 = "21:9"
}

export enum ImageSize {
  K1 = "1K",
  K2 = "2K",
  K4 = "4K"
}