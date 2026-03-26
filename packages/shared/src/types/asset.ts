// ─── Asset Types ────────────────────────────────────

export type AssetType = 'character' | 'scene' | 'prop';
export type AssetStatus = 'pending' | 'generating' | 'generated' | 'confirmed';

export interface Asset {
  id: string;
  projectId: string;
  episodeId: string | null;
  type: AssetType;
  name: string;
  description: string | null;
  imagePrompt: string | null;
  status: AssetStatus;
  currentImageUrl: string | null;
  metadata: Record<string, unknown> | null;
  tags: string[];
  isGlobal: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AssetVersion {
  id: string;
  assetId: string;
  imageUrl: string;
  imagePrompt: string | null;
  version: number;
  isSelected: boolean;
  createdAt: string;
}
