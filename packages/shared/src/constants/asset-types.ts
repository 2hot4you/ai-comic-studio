// ─── 资产类型常量 ───────────────────────────────────

export const AssetTypes = {
  CHARACTER: 'character',
  SCENE: 'scene',
  PROP: 'prop',
} as const;

export const AssetTypeLabels: Record<string, string> = {
  character: '角色',
  scene: '场景',
  prop: '道具',
};

export const AssetStatusLabels: Record<string, string> = {
  pending: '待生成',
  generating: '生成中',
  generated: '已生成',
  confirmed: '已确认',
};

// 运镜方式
export const CameraMovements = [
  { value: 'push', label: '推镜' },
  { value: 'pull', label: '拉镜' },
  { value: 'pan', label: '摇镜' },
  { value: 'dolly', label: '移镜' },
  { value: 'follow', label: '跟镜' },
  { value: 'static', label: '固定' },
  { value: 'closeup', label: '特写' },
  { value: 'overhead', label: '俯拍' },
  { value: 'lowangle', label: '仰拍' },
] as const;
