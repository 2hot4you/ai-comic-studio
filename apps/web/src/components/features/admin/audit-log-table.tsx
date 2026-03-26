'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { AuditLog } from '@/services/admin';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/format';

const moduleLabels: Record<string, string> = {
  auth: '登录',
  user: '用户管理',
  project: '项目管理',
  episode: '剧集管理',
  script: '剧本与故事',
  asset: '角色与场景',
  director: '导演工作台',
  compose: '成片与导出',
  prompt: '提示词管理',
  model: '模型配置',
  settings: '系统设置',
  asset_library: '资产库',
};

const actionLabels: Record<string, string> = {
  login: '登录',
  logout: '退出',
  create: '创建',
  update: '更新',
  delete: '删除',
  enable: '启用',
  disable: '禁用',
  reset_password: '重置密码',
  generate: '生成',
  export: '导出',
};

interface AuditLogTableProps {
  logs: AuditLog[];
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-surface-high">
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              时间
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              用户
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              模块
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              操作
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              详情
            </th>
            <th className="w-10 px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {logs.map((log) => {
            const isExpanded = expandedId === log.id;
            return (
              <tr key={log.id} className="group">
                <td className="px-4 py-3">
                  <span className="whitespace-nowrap text-sm text-muted-foreground">
                    {formatDateTime(log.createdAt)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-foreground">{log.username}</span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="outline">
                    {moduleLabels[log.module] || log.module}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-foreground">
                    {actionLabels[log.action] || log.action}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="max-w-[300px] truncate text-sm text-muted-foreground">
                    {log.detail}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {log.metadata && (
                    <button
                      className="text-muted-foreground hover:text-foreground"
                      onClick={() => setExpandedId(isExpanded ? null : log.id)}
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </td>
                {isExpanded && log.metadata && (
                  <td colSpan={6} className="bg-surface-high px-4 py-3">
                    <pre className="overflow-x-auto rounded-lg bg-surface-lowest p-3 text-xs text-muted-foreground">
                      {JSON.stringify(log.metadata, null, 2)}
                    </pre>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
