'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { PromptTemplate } from '@/services/prompts';
import { Save, RotateCcw, FlaskConical, Lock } from 'lucide-react';

interface PromptEditorProps {
  prompt: PromptTemplate | null;
  onSave: (content: string) => void;
  onReset: () => void;
  onToggleCustom: (isCustom: boolean) => void;
  onTest: () => void;
  isSaving: boolean;
}

export function PromptEditor({ prompt, onSave, onReset, onToggleCustom, onTest, isSaving }: PromptEditorProps) {
  const [content, setContent] = useState('');
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (prompt) {
      setContent(prompt.content);
      setIsDirty(false);
    }
  }, [prompt]);

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    setIsDirty(newContent !== prompt?.content);
  };

  if (!prompt) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        选择一个提示词分类开始编辑
      </div>
    );
  }

  const isReadonly = !prompt.isCustom;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="font-['Space_Grotesk'] text-lg font-bold text-foreground">
            {prompt.name}
          </h2>
          <Badge variant={prompt.isCustom ? 'default' : 'secondary'}>
            {prompt.isCustom ? '自定义' : '全局模板'}
          </Badge>
          <Badge variant="outline">v{prompt.version}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            disabled={!prompt.isCustom}
          >
            <RotateCcw className="h-4 w-4" />
            恢复默认
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onTest}
          >
            <FlaskConical className="h-4 w-4" />
            测试
          </Button>
          <Button
            size="sm"
            onClick={() => onSave(content)}
            loading={isSaving}
            disabled={!isDirty || isReadonly}
          >
            <Save className="h-4 w-4" />
            保存
          </Button>
        </div>
      </div>

      {/* Custom Toggle */}
      <div className="flex items-center gap-4 rounded-lg border border-border bg-muted/30 px-4 py-3">
        <span className="text-sm font-medium text-foreground">来源：</span>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="radio"
            name="source"
            checked={!prompt.isCustom}
            onChange={() => onToggleCustom(false)}
            className="accent-accent"
          />
          <span className="text-sm text-muted-foreground">使用全局模板</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="radio"
            name="source"
            checked={prompt.isCustom}
            onChange={() => onToggleCustom(true)}
            className="accent-accent"
          />
          <span className="text-sm text-muted-foreground">使用自定义</span>
        </label>
      </div>

      {/* Editor */}
      <div className="relative">
        {isReadonly && (
          <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-md bg-muted px-2 py-1">
            <Lock className="h-3 w-3 text-muted-foreground" />
            <span className="text-[10px] font-bold text-muted-foreground">只读</span>
          </div>
        )}
        <textarea
          value={content}
          onChange={(e) => handleContentChange(e.target.value)}
          readOnly={isReadonly}
          rows={16}
          className="w-full rounded-xl border border-border bg-input p-4 font-mono text-sm leading-6 text-foreground placeholder:text-muted-foreground/30 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-60"
          placeholder="输入提示词内容..."
        />
      </div>

      {/* Variable Docs */}
      {prompt.variables.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-muted-foreground">
            可用变量
          </h3>
          <div className="space-y-2">
            {prompt.variables.map((v) => (
              <div key={v.key} className="flex items-start gap-3">
                <code className="shrink-0 rounded bg-accent/10 px-2 py-0.5 font-mono text-xs text-accent">
                  {`{{${v.key}}}`}
                </code>
                <div>
                  <span className="text-xs font-bold text-foreground">{v.label}</span>
                  <span className="ml-2 text-xs text-muted-foreground">{v.description}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
