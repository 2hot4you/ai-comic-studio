'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import type { AIModel, AIModelType, CreateAIModelDto, UpdateAIModelDto } from '@/services/admin';

const modelTypeOptions = [
  { value: 'text2text', label: '文生文' },
  { value: 'text2image', label: '文生图' },
  { value: 'image2video', label: '图生视频' },
  { value: 'tts', label: 'TTS 配音' },
  { value: 'image_understanding', label: '图像理解' },
];

interface ModelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  model: AIModel | null; // null = create mode
  onSubmit: (data: CreateAIModelDto | { id: string; dto: UpdateAIModelDto }) => void;
  loading?: boolean;
}

export function ModelDialog({ open, onOpenChange, model, onSubmit, loading }: ModelDialogProps) {
  const isEdit = !!model;

  const [name, setName] = useState('');
  const [type, setType] = useState<AIModelType>('text2text');
  const [provider, setProvider] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [modelId, setModelId] = useState('');
  const [paramsJson, setParamsJson] = useState('{}');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (model) {
      setName(model.name);
      setType(model.type);
      setProvider(model.provider);
      setEndpoint(model.endpoint);
      setApiKey(''); // Don't prefill API key for security
      setModelId(model.modelId || '');
      setParamsJson(JSON.stringify(model.params || {}, null, 2));
    } else {
      setName('');
      setType('text2text');
      setProvider('');
      setEndpoint('');
      setApiKey('');
      setModelId('');
      setParamsJson('{}');
    }
    setErrors({});
  }, [model, open]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name) errs.name = '请输入模型名称';
    if (!provider) errs.provider = '请输入 Provider';
    if (!endpoint) errs.endpoint = '请输入 Endpoint';
    if (!isEdit && !apiKey) errs.apiKey = '请输入 API Key';
    try {
      JSON.parse(paramsJson);
    } catch {
      errs.paramsJson = '参数 JSON 格式不正确';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const params = JSON.parse(paramsJson);

    if (isEdit) {
      const dto: UpdateAIModelDto = { name, provider, endpoint, modelId, params };
      if (apiKey) dto.apiKey = apiKey;
      onSubmit({ id: model!.id, dto });
    } else {
      onSubmit({ name, type, provider, endpoint, apiKey, modelId, params } as CreateAIModelDto);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? '编辑模型' : '添加模型'}</DialogTitle>
        </DialogHeader>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
          <Input
            label="模型名称"
            placeholder="如：Claude 3.5 Sonnet"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
          />
          <Select
            label="模型类型"
            value={type}
            onValueChange={(v) => setType(v as AIModelType)}
            options={modelTypeOptions}
            disabled={isEdit}
          />
          <Input
            label="Provider"
            placeholder="如：Anthropic、OpenAI"
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            error={errors.provider}
          />
          <Input
            label="Endpoint"
            placeholder="https://api.example.com/v1"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            error={errors.endpoint}
          />
          <Input
            label="API Key"
            type="password"
            placeholder={isEdit ? '留空则不修改' : '输入 API Key'}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            error={errors.apiKey}
          />
          <Input
            label="Model ID"
            placeholder="如：claude-3-5-sonnet、gpt-4o"
            value={modelId}
            onChange={(e) => setModelId(e.target.value)}
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">默认参数 (JSON)</label>
            <textarea
              value={paramsJson}
              onChange={(e) => setParamsJson(e.target.value)}
              rows={4}
              className="w-full rounded-lg border border-border bg-input px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder='{"temperature": 0.7}'
            />
            {errors.paramsJson && (
              <p className="text-xs text-destructive">{errors.paramsJson}</p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={loading}>
            取消
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            {isEdit ? '保存' : '添加'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
