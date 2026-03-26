'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useWorkspaceStore } from '@/stores/workspace.store';

export default function EpisodeLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ projectId: string; episodeId: string }>();
  const setWorkspace = useWorkspaceStore((s) => s.setWorkspace);

  useEffect(() => {
    if (params.projectId && params.episodeId) {
      setWorkspace(params.projectId, params.episodeId);
    }
  }, [params.projectId, params.episodeId, setWorkspace]);

  return <>{children}</>;
}
