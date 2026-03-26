'use client';

import { useRef, useEffect } from 'react';
import { cn } from '@/lib/cn';
import { Wand2, PenLine, CornerDownRight, Undo2, Upload } from 'lucide-react';

interface ScriptEditorProps {
  content: string;
  onContentChange: (content: string) => void;
  isSaving: boolean;
  lastSavedAt: string | null;
  wordCount: number;
  onImport?: () => void;
}

export function ScriptEditor({
  content,
  onContentChange,
  isSaving,
  lastSavedAt,
  wordCount,
  onImport,
}: ScriptEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }
  }, [content]);

  // Generate estimated storyboards count
  const estimatedStoryboards = Math.max(1, Math.round(wordCount / 100));

  return (
    <section className="flex flex-1 flex-col bg-background">
      {/* AI Toolbar */}
      <div className="flex h-12 items-center justify-between border-b border-border px-5">
        <div className="flex items-center gap-1">
          <button className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <Wand2 className="h-4 w-4" />
            <span className="text-xs font-bold">改写全文</span>
          </button>
          <button className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <CornerDownRight className="h-4 w-4" />
            <span className="text-xs font-bold">续写</span>
          </button>
          <div className="mx-2 h-4 w-px bg-border" />
          <button className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <PenLine className="h-4 w-4" />
            <span className="text-xs font-bold">选段改写</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:text-foreground">
            <Undo2 className="h-4 w-4" />
            <span className="text-xs font-bold">撤回改写</span>
          </button>
          {onImport && (
            <button
              onClick={onImport}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Upload className="h-4 w-4" />
              <span className="text-xs font-bold">导入</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex flex-1 overflow-y-auto p-8">
        <div className="mx-auto flex w-full max-w-3xl gap-6">
          {/* Line numbers */}
          <div className="hidden select-none pt-0.5 text-right font-mono text-sm leading-8 text-muted-foreground/30 sm:block">
            {content.split('\n').map((_, i) => (
              <div key={i}>{String(i + 1).padStart(2, '0')}</div>
            ))}
            {content === '' && <div>01</div>}
          </div>

          {/* Content */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            className="flex-1 resize-none border-none bg-transparent text-lg leading-8 text-foreground/90 placeholder:text-muted-foreground/30 focus:outline-none focus:ring-0"
            placeholder="在这里开始你的创作...

场景 01：繁华都市的夜晚

霓虹灯在雨后的街道上闪烁，倒映出五彩斑斓的光影..."
            spellCheck={false}
            style={{ minHeight: '400px' }}
          />
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="border-t border-border p-3">
        <div className="mx-auto flex max-w-max items-center gap-4 rounded-full border border-border bg-card/70 px-5 py-2 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                isSaving ? 'animate-pulse bg-yellow-500' : 'bg-emerald-500',
              )}
            />
            <span className="text-[10px] font-bold uppercase tracking-tighter text-muted-foreground">
              {isSaving
                ? '保存中...'
                : lastSavedAt
                  ? `已保存 ${lastSavedAt}`
                  : '未保存'}
            </span>
          </div>
          <div className="h-3 w-px bg-border" />
          <span className="text-[10px] font-bold uppercase tracking-tighter text-muted-foreground">
            字数：{wordCount.toLocaleString()}
          </span>
          <div className="h-3 w-px bg-border" />
          <span className="text-[10px] font-bold uppercase tracking-tighter text-muted-foreground">
            预估分镜：{estimatedStoryboards} 个
          </span>
        </div>
      </div>
    </section>
  );
}
