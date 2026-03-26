'use client';

import { LoadingSkeleton } from '@/components/shared/loading-skeleton';
import { SettingsForm } from '@/components/features/admin';
import {
  useSystemSettings,
  useUpdateSettings,
  useTestStorageConnection,
} from '@/hooks/use-admin';
import type { SystemSettings } from '@/services/admin';

export default function SettingsPage() {
  const { data: settings, isLoading } = useSystemSettings();
  const updateMut = useUpdateSettings();
  const testStorageMut = useTestStorageConnection();

  const handleSave = (data: Partial<SystemSettings>) => {
    updateMut.mutate(data);
  };

  const handleTestStorage = async () => {
    return await testStorageMut.mutateAsync();
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="font-['Space_Grotesk'] text-2xl font-bold text-foreground">系统设置</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理系统全局配置</p>
      </div>

      {isLoading ? (
        <LoadingSkeleton variant="detail" />
      ) : (
        <SettingsForm
          settings={settings}
          onSave={handleSave}
          onTestStorage={handleTestStorage}
          saving={updateMut.isPending}
        />
      )}
    </div>
  );
}
