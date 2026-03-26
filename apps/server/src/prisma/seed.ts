import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. 创建默认管理员
  const adminPasswordHash = await bcrypt.hash('admin123456', 12);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      displayName: '系统管理员',
      passwordHash: adminPasswordHash,
      role: 'admin',
      status: 'active',
      forcePasswordChange: false,
    },
  });

  console.log(`  ✅ Admin user: ${admin.username} (${admin.id})`);

  // 2. 创建默认成员（用于测试）
  const memberPasswordHash = await bcrypt.hash('member123456', 12);

  const member = await prisma.user.upsert({
    where: { username: 'member' },
    update: {},
    create: {
      username: 'member',
      displayName: '测试用户',
      passwordHash: memberPasswordHash,
      role: 'member',
      status: 'active',
      forcePasswordChange: false,
    },
  });

  console.log(`  ✅ Member user: ${member.username} (${member.id})`);

  // 3. 创建默认系统设置
  const defaultSettings: Array<{ key: string; value: unknown }> = [
    { key: 'site.name', value: 'AI Comic Studio' },
    { key: 'site.description', value: 'AI 驱动的漫剧内容生产工具' },
    { key: 'storage.type', value: 'local' },
    { key: 'task.max_concurrency', value: 3 },
    { key: 'task.user_max_concurrency', value: 2 },
    { key: 'task.timeout_seconds', value: 300 },
    { key: 'autosave.interval_seconds', value: 30 },
    { key: 'security.login_fail_lock_count', value: 5 },
    { key: 'security.lock_duration_minutes', value: 15 },
    { key: 'security.session_ttl_days', value: 1 },
  ];

  for (const setting of defaultSettings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: {
        key: setting.key,
        value: setting.value as any,
        updatedBy: admin.id,
      },
    });
  }

  console.log(`  ✅ System settings: ${defaultSettings.length} entries`);

  console.log('🌱 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
