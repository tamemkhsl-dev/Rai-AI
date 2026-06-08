
export interface User {
  name: string;
  email: string;
  gender: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  imageUrl?: string;
  videoUrl?: string;
}

export enum FeatureType {
    Chat = 'Sawalif',
    Image = 'Image Design',
    Video = 'Video Design',
    Code = 'App/Game Coder'
}

export type Feature = FeatureType;

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  feature: Feature;
  createdAt: string;
}