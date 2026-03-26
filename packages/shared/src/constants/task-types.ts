// ─── 任务类型常量 ───────────────────────────────────

export const TaskTypes = {
  STORYBOARD_GEN: 'storyboard_gen',
  CHARACTER_IMAGE: 'character_image',
  SCENE_IMAGE: 'scene_image',
  PROP_IMAGE: 'prop_image',
  VIDEO_GEN: 'video_gen',
  VOICEOVER_GEN: 'voiceover_gen',
  COMPOSITION: 'composition',
  STYLE_REVERSE: 'style_reverse',
} as const;

export const TaskTypeLabels: Record<string, string> = {
  storyboard_gen: '分镜生成',
  character_image: '角色生图',
  scene_image: '场景生图',
  prop_image: '道具生图',
  video_gen: '视频生成',
  voiceover_gen: '配音生成',
  composition: '成片合成',
  style_reverse: '风格反推',
};

export const TaskStatusLabels: Record<string, string> = {
  queued: '排队中',
  running: '进行中',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
};
