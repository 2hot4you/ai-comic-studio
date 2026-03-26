// ─── Episode Types ──────────────────────────────────

export type CreationMode = 'standard' | 'advanced';
export type AspectRatio = '16:9' | '9:16' | '4:3' | '1:1';

export interface VisualStyle {
  preset?: string;
  custom?: string;
  referenceUrl?: string;
}

export interface Episode {
  id: string;
  seasonId: string;
  projectId: string;
  title: string;
  episodeNumber: number;
  sortOrder: number;
  creationMode: CreationMode;
  outputLanguage: string;
  aspectRatio: AspectRatio;
  targetDuration: number;
  visualStyle: VisualStyle | null;
  storyboardModelId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Season {
  id: string;
  projectId: string;
  name: string;
  sortOrder: number;
  episodes: Episode[];
  createdAt: string;
  updatedAt: string;
}
