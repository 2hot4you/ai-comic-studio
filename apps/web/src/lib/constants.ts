export const APP_NAME = 'AI Comic Studio';
export const DEFAULT_PAGE_SIZE = 20;
export const AUTO_SAVE_INTERVAL = 30000; // 30 seconds
export const DEBOUNCE_DELAY = 300;
export const MAX_UPLOAD_SIZE = 10 * 1024 * 1024; // 10MB

export const VISUAL_STYLE_PRESETS = [
  { id: 'anime', label: '日漫', description: 'Japanese anime style' },
  { id: 'comic', label: '美漫', description: 'American comic style' },
  { id: 'watercolor', label: '水彩', description: 'Watercolor painting' },
  { id: 'cyberpunk', label: '赛博朋克', description: 'Cyberpunk aesthetic' },
  { id: 'realistic', label: '写实', description: 'Photorealistic style' },
  { id: 'minimalist', label: '极简', description: 'Minimalist line art' },
] as const;

export const CAMERA_MOVEMENTS = [
  { id: 'push', label: '推镜' },
  { id: 'pull', label: '拉镜' },
  { id: 'pan', label: '摇镜' },
  { id: 'dolly', label: '移镜' },
  { id: 'follow', label: '跟镜' },
  { id: 'static', label: '固定' },
  { id: 'closeup', label: '特写' },
  { id: 'overhead', label: '俯拍' },
  { id: 'lowangle', label: '仰拍' },
] as const;

export const ASPECT_RATIOS = [
  { id: '16:9', label: '16:9 横屏' },
  { id: '9:16', label: '9:16 竖屏' },
  { id: '4:3', label: '4:3' },
  { id: '1:1', label: '1:1' },
] as const;

export const LANGUAGES = [
  { id: 'zh-CN', label: '中文简体' },
  { id: 'zh-TW', label: '中文繁体' },
  { id: 'en', label: 'English' },
  { id: 'ja', label: '日本語' },
  { id: 'ko', label: '한국어' },
] as const;

export const DURATIONS = [
  { id: 30, label: '30s' },
  { id: 60, label: '60s' },
  { id: 120, label: '2min' },
  { id: 300, label: '5min' },
] as const;
