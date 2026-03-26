'use client';

import { useState, useEffect } from 'react';
import type { User } from '@ai-comic/shared';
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

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onSubmit: (id: string, data: { displayName?: string; role?: 'admin' | 'member' }) => void;
  loading?: boolean;
}

export function EditUserDialog({ open, onOpenChange, user, onSubmit, loading }: EditUserDialogProps) {
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'admin' | 'member'>('member');

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setRole(user.role);
    }
  }, [user]);

  const handleSubmit = () => {
    if (!user || !displayName) return;
    onSubmit(user.id, { displayName, role });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>编辑用户</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            label="用户名"
            value={user?.username || ''}
            disabled
            hint="用户名创建后不可修改"
          />
          <Input
            label="显示名"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
          <Select
            label="角色"
            value={role}
            onValueChange={(v) => setRole(v as 'admin' | 'member')}
            options={[
              { value: 'admin', label: '管理员' },
              { value: 'member', label: '成员' },
            ]}
          />
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={loading}>
            取消
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
