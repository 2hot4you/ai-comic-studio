import { create } from 'zustand';

interface WorkspaceState {
  currentProjectId: string | null;
  currentEpisodeId: string | null;
  setCurrentProject: (projectId: string | null) => void;
  setCurrentEpisode: (episodeId: string | null) => void;
  setWorkspace: (projectId: string, episodeId: string) => void;
  clearWorkspace: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>()((set) => ({
  currentProjectId: null,
  currentEpisodeId: null,

  setCurrentProject: (projectId) =>
    set({ currentProjectId: projectId }),

  setCurrentEpisode: (episodeId) =>
    set({ currentEpisodeId: episodeId }),

  setWorkspace: (projectId, episodeId) =>
    set({ currentProjectId: projectId, currentEpisodeId: episodeId }),

  clearWorkspace: () =>
    set({ currentProjectId: null, currentEpisodeId: null }),
}));
