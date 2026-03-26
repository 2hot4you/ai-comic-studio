'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { KeyRound, Copy, Check } from 'lucide-react';
import type { User } from '@ai-comic/shared';

interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onConfirm: (id: string) => Promise<{ data: { data: { tempPassword: string } } } | unknown>;
  loading?: boolean;
}

export function ResetPasswordDialog({ open, onOpenChange, user, onConfirm, loading }: ResetPasswordDialogProps) {
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleReset = async () => {
    if (!user) return;
    try {
      const res: any = await onConfirm(user.id);
      setTempPassword(res?.data?.data?.tempPassword || res?.data?.tempPassword || '临时密码');
    } catch {
      // error handled in hook
    }
  };

  const handleCopy = async () => {
    if (tempPassword) {
      await navigator.clipboard.writeText(tempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClose = (v: boolean) => {
    if (!v) {
      setTempPassword(null);
      setCopied(false);
    }
    onOpenChange(v);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>重置密码</DialogTitle>
          {!tempPassword && (
            <DialogDescription>
              确认为用户 <strong className="text-foreground">{user?.username}</strong> 重置密码？
              重置后将生成临时密码，用户需在首次登录后修改。
            </DialogDescription>
          )}
        </DialogHeader>

        {tempPassword ? (
          <div className="space-y-3">
            <div className="rounded-lg border border-border bg-surface-high p-4">
              <p className="mb-1 text-xs text-muted-foreground">临时密码</p>
              <div className="flex items-center justify-between">
                <code className="font-mono text-lg text-primary">{tempPassword}</code>
                <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8">
                  {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              请将此密码发送给用户，用户首次登录后需要修改密码。
            </p>
          </div>
        ) : null}

        <DialogFooter>
          {tempPassword ? (
            <Button onClick={() => handleClose(false)}>完成</Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => handleClose(false)} disabled={loading}>
                取消
              </Button>
              <Button
                onClick={handleReset}
                loading={loading}
                leftIcon={<KeyRound className="h-4 w-4" />}
              >
                确认重置
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
