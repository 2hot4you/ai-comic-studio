'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import type { StoryboardGenerateResult } from '@/services/scripts';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface StoryboardPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: StoryboardGenerateResult | null;
  onConfirm: (data: StoryboardGenerateResult) => void;
  onRegenerate: () => void;
  isConfirming: boolean;
}

export function StoryboardPreview({
  open,
  onOpenChange,
  result,
  onConfirm,
  onRegenerate,
  isConfirming,
}: StoryboardPreviewProps) {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  if (!result) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-4xl overflow-hidden">
        <DialogHeader>
          <DialogTitle>分镜预览</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto pr-2" style={{ maxHeight: 'calc(85vh - 160px)' }}>
          {/* Storyboards */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              分镜列表 ({result.storyboards.length} 个)
            </h3>
            {result.storyboards.map((sb, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-border bg-muted/30"
              >
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-4 py-3 text-left"
                  onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-accent/20 text-xs font-bold text-accent">
                      {sb.order}
                    </span>
                    <span className="text-sm font-medium text-foreground line-clamp-1">
                      {sb.sceneDescription}
                    </span>
                  </div>
                  {expandedIdx === idx ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {expandedIdx === idx && (
                  <div className="space-y-3 border-t border-border px-4 py-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground">
                        运镜
                      </span>
                      <p className="text-sm text-foreground">{sb.cameraMovement}</p>
                    </div>
                    {sb.dialogue.length > 0 && (
                      <div>
                        <span className="text-[10px] font-bold uppercase text-muted-foreground">
                          台词
                        </span>
                        {sb.dialogue.map((d, di) => (
                          <p key={di} className="text-sm text-foreground">
                            <span className="font-bold text-accent">{d.speaker}:</span>{' '}
                            {d.text}
                          </p>
                        ))}
                      </div>
                    )}
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground">
                        动作描述
                      </span>
                      <p className="text-sm text-foreground">{sb.actionDescription}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {sb.characters.map((c) => (
                        <Badge key={c} variant="default">👤 {c}</Badge>
                      ))}
                      {sb.scenes.map((s) => (
                        <Badge key={s} variant="secondary">🎬 {s}</Badge>
                      ))}
                      {sb.props.map((p) => (
                        <Badge key={p} variant="outline">🎭 {p}</Badge>
                      ))}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      时长: {sb.duration}s
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Identified Assets */}
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                角色 ({result.characters.length})
              </h4>
              {result.characters.map((c) => (
                <div key={c.name} className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-sm font-bold text-foreground">{c.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                    {c.description}
                  </p>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                场景 ({result.scenes.length})
              </h4>
              {result.scenes.map((s) => (
                <div key={s.name} className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-sm font-bold text-foreground">{s.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                    {s.description}
                  </p>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                道具 ({result.props.length})
              </h4>
              {result.props.map((p) => (
                <div key={p.name} className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-sm font-bold text-foreground">{p.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                    {p.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onRegenerate}>
            重新生成
          </Button>
          <Button
            onClick={() => onConfirm(result)}
            loading={isConfirming}
            disabled={isConfirming}
          >
            确认分镜
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
