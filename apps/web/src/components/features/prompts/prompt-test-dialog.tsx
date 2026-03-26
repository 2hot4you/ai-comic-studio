'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import type { PromptTemplate, TestPromptResult } from '@/services/prompts';
import { FlaskConical, Clock, Zap } from 'lucide-react';

interface PromptTestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prompt: PromptTemplate | null;
  onTest: (variables: Record<string, string>) => Promise<TestPromptResult | undefined>;
  isTesting: boolean;
}

export function PromptTestDialog({ open, onOpenChange, prompt, onTest, isTesting }: PromptTestDialogProps) {
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TestPromptResult | null>(null);

  useEffect(() => {
    if (prompt) {
      const vars: Record<string, string> = {};
      prompt.variables.forEach((v) => { vars[v.key] = ''; });
      setVariables(vars);
      setResult(null);
    }
  }, [prompt]);

  const handleTest = async () => {
    const res = await onTest(variables);
    if (res) setResult(res);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-accent" />
            测试提示词
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto" style={{ maxHeight: 'calc(85vh - 160px)' }}>
          {/* Variable Inputs */}
          {prompt?.variables.map((v) => (
            <Input
              key={v.key}
              label={`${v.label} ({{${v.key}}})`}
              hint={v.description}
              value={variables[v.key] || ''}
              onChange={(e) => setVariables({ ...variables, [v.key]: e.target.value })}
              placeholder={`输入 ${v.label}...`}
            />
          ))}

          {/* Result */}
          {result && (
            <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  Tokens: {result.tokensUsed}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {result.durationMs}ms
                </span>
              </div>
              <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-background p-4 font-mono text-sm text-foreground">
                {result.output}
              </pre>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>关闭</Button>
          <Button onClick={handleTest} loading={isTesting}>
            <FlaskConical className="h-4 w-4" />
            运行测试
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
