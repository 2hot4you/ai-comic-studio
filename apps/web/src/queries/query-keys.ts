// ─── TanStack Query Key 定义 ────────────────────────
// 所有 Query Key 集中管理，避免硬编码

export const queryKeys = {
  // 项目
  projects: {
    all: ['projects'] as const,
    list: (params?: Record<string, unknown>) => ['projects', 'list', params] as const,
    detail: (id: string) => ['projects', 'detail', id] as const,
    stats: (id: string) => ['projects', 'stats', id] as const,
    members: (id: string) => ['projects', 'members', id] as const,
  },

  // 季 / 集
  seasons: {
    all: ['seasons'] as const,
    list: (projectId: string) => ['seasons', 'list', projectId] as const,
  },
  episodes: {
    all: ['episodes'] as const,
    detail: (id: string) => ['episodes', 'detail', id] as const,
  },

  // 剧本
  scripts: {
    detail: (episodeId: string) => ['scripts', 'detail', episodeId] as const,
    versions: (episodeId: string) => ['scripts', 'versions', episodeId] as const,
  },

  // 资产
  assets: {
    all: ['assets'] as const,
    list: (episodeId: string, type?: string) => ['assets', 'list', episodeId, type] as const,
    detail: (id: string) => ['assets', 'detail', id] as const,
    versions: (id: string) => ['assets', 'versions', id] as const,
    library: (params?: Record<string, unknown>) => ['assets', 'library', params] as const,
  },

  // 分镜
  storyboards: {
    all: ['storyboards'] as const,
    list: (episodeId: string) => ['storyboards', 'list', episodeId] as const,
    detail: (id: string) => ['storyboards', 'detail', id] as const,
  },

  // 成片
  compositions: {
    detail: (episodeId: string) => ['compositions', 'detail', episodeId] as const,
  },

  // 任务
  tasks: {
    all: ['tasks'] as const,
    list: (params?: Record<string, unknown>) => ['tasks', 'list', params] as const,
    detail: (id: string) => ['tasks', 'detail', id] as const,
    stats: () => ['tasks', 'stats'] as const,
  },

  // 通知
  notifications: {
    all: ['notifications'] as const,
    list: (params?: Record<string, unknown>) => ['notifications', 'list', params] as const,
    unreadCount: () => ['notifications', 'unread-count'] as const,
  },

  // 提示词
  prompts: {
    list: (episodeId: string) => ['prompts', 'list', episodeId] as const,
    detail: (id: string) => ['prompts', 'detail', id] as const,
    versions: (id: string) => ['prompts', 'versions', id] as const,
  },

  // 管理员
  admin: {
    users: (params?: Record<string, unknown>) => ['admin', 'users', params] as const,
    models: (type?: string) => ['admin', 'models', type] as const,
    settings: () => ['admin', 'settings'] as const,
    auditLogs: (params?: Record<string, unknown>) => ['admin', 'audit-logs', params] as const,
    globalPrompts: () => ['admin', 'prompts'] as const,
  },
} as const;
