'use client';

import { useEffect, useCallback, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from '@/lib/socket';

export interface TaskProgress {
  taskId: string;
  type: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  result?: any;
  error?: string;
}

interface UseWebSocketOptions {
  episodeId: string;
  onTaskProgress?: (progress: TaskProgress) => void;
  onTaskComplete?: (progress: TaskProgress) => void;
  onTaskFailed?: (progress: TaskProgress) => void;
}

export function useWebSocket({ episodeId, onTaskProgress, onTaskComplete, onTaskFailed }: UseWebSocketOptions) {
  const queryClient = useQueryClient();
  const [activeTasks, setActiveTasks] = useState<Map<string, TaskProgress>>(new Map());
  const callbacksRef = useRef({ onTaskProgress, onTaskComplete, onTaskFailed });
  callbacksRef.current = { onTaskProgress, onTaskComplete, onTaskFailed };

  useEffect(() => {
    if (!episodeId) return;

    const socket = getSocket();
    if (!socket.connected) return;

    const handleProgress = (data: TaskProgress) => {
      setActiveTasks((prev) => {
        const next = new Map(prev);
        next.set(data.taskId, data);
        return next;
      });

      callbacksRef.current.onTaskProgress?.(data);

      if (data.status === 'completed') {
        callbacksRef.current.onTaskComplete?.(data);
        // Invalidate relevant queries based on task type
        if (data.type === 'asset_generation') {
          queryClient.invalidateQueries({ queryKey: ['assets'] });
        } else if (data.type === 'video_generation') {
          queryClient.invalidateQueries({ queryKey: ['storyboards'] });
        } else if (data.type === 'voiceover_generation') {
          queryClient.invalidateQueries({ queryKey: ['storyboards'] });
        } else if (data.type === 'composition_export') {
          queryClient.invalidateQueries({ queryKey: ['compositions'] });
        }

        // Remove from active tasks after a delay
        setTimeout(() => {
          setActiveTasks((prev) => {
            const next = new Map(prev);
            next.delete(data.taskId);
            return next;
          });
        }, 3000);
      }

      if (data.status === 'failed') {
        callbacksRef.current.onTaskFailed?.(data);
      }
    };

    // Join episode room for scoped events
    socket.emit('join:episode', { episodeId });
    socket.on('task:progress', handleProgress);

    return () => {
      socket.off('task:progress', handleProgress);
      socket.emit('leave:episode', { episodeId });
    };
  }, [episodeId, queryClient]);

  const getTaskProgress = useCallback(
    (taskId: string) => activeTasks.get(taskId) || null,
    [activeTasks],
  );

  const isTaskActive = useCallback(
    (taskId: string) => {
      const task = activeTasks.get(taskId);
      return task ? task.status === 'pending' || task.status === 'processing' : false;
    },
    [activeTasks],
  );

  return {
    activeTasks,
    getTaskProgress,
    isTaskActive,
  };
}
