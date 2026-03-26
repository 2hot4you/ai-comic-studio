'use client';

import { useState } from 'react';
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

interface CreateUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    username: string;
    displayName: string;
    password: string;
    role: 'admin' | 'member';
  }) => void;
  loading?: boolean;
}

export function CreateUserDialog({ open, onOpenChange, onSubmit, loading }: CreateUserDialogProps) {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'member'>('member');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!username) errs.username = '请输入用户名';
    else if (!/^[a-zA-Z0-9_]{3,20}$/.test(username))
      errs.username = '仅允许英文/数字/下划线，3-20 字符';
    if (!displayName) errs.displayName = '请输入显示名';
    else if (displayName.length > 30) errs.displayName = '最多 30 个字符';
    if (!password) errs.password = '请输入初始密码';
    else if (password.length < 8) errs.password = '至少 8 个字符';
    else if (!/[a-zA-Z]/.test(password) || !/\d/.test(password))
      errs.password = '需包含字母和数字';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({ username, displayName, password, role });
  };

  const handleClose = (v: boolean) => {
    if (!v) {
      setUsername('');
      setDisplayName('');
      setPassword('');
      setRole('member');
      setErrors({});
    }
    onOpenChange(v);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>创建用户</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            label="用户名"
            placeholder="仅英文、数字、下划线"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={errors.username}
          />
          <Input
            label="显示名"
            placeholder="显示名称"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            error={errors.displayName}
          />
          <Input
            label="初始密码"
            type="password"
            placeholder="至少 8 字符，包含字母和数字"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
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
          <Button variant="ghost" onClick={() => handleClose(false)} disabled={loading}>
            取消
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            创建
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
