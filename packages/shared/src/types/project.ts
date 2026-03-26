// ─── Project Types ──────────────────────────────────

export type ProjectMemberRole = 'creator' | 'editor' | 'viewer';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  coverUrl: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: ProjectMemberRole;
  createdAt: string;
}

export interface ProjectWithStats extends Project {
  characterCount: number;
  sceneCount: number;
  propCount: number;
  seasonCount: number;
  episodeCount: number;
}
