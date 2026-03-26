'use client';

import { useState, useEffect } from 'react';
import { Save, Zap } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import type { SystemSettings } from '@/services/admin';
import { cn } from '@/lib/cn';

interface SettingsFormProps {
  settings: SystemSettings | undefined;
  onSave: (data: Partial<SystemSettings>) => void;
  onTestStorage: () => Promise<unknown>;
  saving: boolean;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 border-b border-border pb-2">
      <h3 className="font-['Space_Grotesk'] text-base font-semibold text-foreground">
        {children}
      </h3>
    </div>
  );
}

export function SettingsForm({ settings, onSave, onTestStorage, saving }: SettingsFormProps) {
  const [form, setForm] = useState<Partial<SystemSettings>>({});
  const [storageTestResult, setStorageTestResult] = useState<{ success: boolean; error?: string } | null>(null);
  const [testingStorage, setTestingStorage] = useState(false);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const update = (key: keyof SystemSettings, value: unknown) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleTestStorage = async () => {
    setTestingStorage(true);
    setStorageTestResult(null);
    try {
      const res: any = await onTestStorage();
      setStorageTestResult(res?.data?.data || { success: true });
    } catch {
      setStorageTestResult({ success: false, error: '连接失败' });
    } finally {
      setTestingStorage(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 站点设置 */}
      <section className="rounded-xl border border-border bg-card p-6">
        <SectionTitle>基础设置</SectionTitle>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Input
            label="站点名称"
            value={form.siteName || ''}
            onChange={(e) => update('siteName', e.target.value)}
            placeholder="AI Comic Studio"
          />
          <Input
            label="站点描述"
            value={form.siteDescription || ''}
            onChange={(e) => update('siteDescription', e.target.value)}
            placeholder="AI 驱动的漫剧内容生产工具"
          />
        </div>
      </section>

      {/* 存储设置 */}
      <section className="rounded-xl border border-border bg-card p-6">
        <SectionTitle>存储配置</SectionTitle>
        <div className="space-y-4">
          <Select
            label="存储方式"
            value={form.storageType || 'local'}
            onValueChange={(v) => update('storageType', v)}
            options={[
              { value: 'local', label: '本地存储' },
              { value: 's3', label: 'S3 兼容存储' },
              { value: 'oss', label: '阿里云 OSS' },
            ]}
          />
          {form.storageType === 'local' && (
            <Input
              label="存储路径"
              value={form.storagePath || ''}
              onChange={(e) => update('storagePath', e.target.value)}
              placeholder="/data/uploads"
            />
          )}
          {(form.storageType === 's3' || form.storageType === 'oss') && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Input
                label="Endpoint"
                value={form.s3Endpoint || ''}
                onChange={(e) => update('s3Endpoint', e.target.value)}
                placeholder="https://s3.amazonaws.com"
              />
              <Input
                label="Access Key"
                value={form.s3AccessKey || ''}
                onChange={(e) => update('s3AccessKey', e.target.value)}
              />
              <Input
                label="Secret Key"
                type="password"
                value={form.s3SecretKey || ''}
                onChange={(e) => update('s3SecretKey', e.target.value)}
              />
              <Input
                label="Bucket"
                value={form.s3Bucket || ''}
                onChange={(e) => update('s3Bucket', e.target.value)}
              />
              <Input
                label="Region"
                value={form.s3Region || ''}
                onChange={(e) => update('s3Region', e.target.value)}
              />
            </div>
          )}
          {form.storageType !== 'local' && (
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleTestStorage}
                loading={testingStorage}
                leftIcon={<Zap className="h-3.5 w-3.5" />}
              >
                测试连接
              </Button>
              {storageTestResult && (
                <span
                  className={cn(
                    'text-xs',
                    storageTestResult.success ? 'text-green-400' : 'text-red-400',
                  )}
                >
                  {storageTestResult.success ? '✅ 连接成功' : `❌ ${storageTestResult.error}`}
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 任务设置 */}
      <section className="rounded-xl border border-border bg-card p-6">
        <SectionTitle>任务与性能</SectionTitle>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Input
            label="最大并发任务数"
            type="number"
            value={String(form.maxConcurrentTasks ?? 3)}
            onChange={(e) => update('maxConcurrentTasks', Number(e.target.value))}
          />
          <Input
            label="单用户最大并发"
            type="number"
            value={String(form.maxUserConcurrentTasks ?? 2)}
            onChange={(e) => update('maxUserConcurrentTasks', Number(e.target.value))}
          />
          <Input
            label="任务超时时间 (秒)"
            type="number"
            value={String(form.taskTimeout ?? 300)}
            onChange={(e) => update('taskTimeout', Number(e.target.value))}
          />
          <Input
            label="自动保存间隔 (秒)"
            type="number"
            value={String(form.autoSaveInterval ?? 30)}
            onChange={(e) => update('autoSaveInterval', Number(e.target.value))}
          />
        </div>
      </section>

      {/* 安全设置 */}
      <section className="rounded-xl border border-border bg-card p-6">
        <SectionTitle>安全设置</SectionTitle>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Input
            label="登录失败锁定次数"
            type="number"
            value={String(form.loginLockAttempts ?? 5)}
            onChange={(e) => update('loginLockAttempts', Number(e.target.value))}
          />
          <Input
            label="锁定时长 (分钟)"
            type="number"
            value={String(form.loginLockDuration ?? 15)}
            onChange={(e) => update('loginLockDuration', Number(e.target.value))}
          />
          <Input
            label="Session 有效期 (天)"
            type="number"
            value={String(form.sessionExpiry ?? 1)}
            onChange={(e) => update('sessionExpiry', Number(e.target.value))}
            hint="勾选「记住登录」时为 30 天"
          />
        </div>
      </section>

      {/* 保存按钮 */}
      <div className="flex justify-end">
        <Button
          onClick={() => onSave(form)}
          loading={saving}
          leftIcon={<Save className="h-4 w-4" />}
          size="lg"
        >
          保存设置
        </Button>
      </div>
    </div>
  );
}
