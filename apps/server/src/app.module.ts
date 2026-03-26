import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { ProjectModule } from './modules/project/project.module';
import { SeasonModule } from './modules/season/season.module';
import { EpisodeModule } from './modules/episode/episode.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ScriptModule } from './modules/script/script.module';
import { StoryboardModule } from './modules/storyboard/storyboard.module';
import { AssetModule } from './modules/asset/asset.module';
import { AiModelModule } from './modules/ai-model/ai-model.module';
import { TaskModule } from './modules/task/task.module';
import { StorageModule } from './modules/storage/storage.module';
import { EventsModule } from './modules/gateway/events.module';
import { SystemSettingModule } from './modules/system-setting/system-setting.module';
import { AuditLogModule } from './modules/audit-log/audit-log.module';
import { AssetLibraryModule } from './modules/asset-library/asset-library.module';
import { TaskCenterModule } from './modules/task-center/task-center.module';
import { AiProviderModule } from './modules/ai-provider/ai-provider.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { AuditLogInterceptor } from './common/interceptors/audit-log.interceptor';

@Module({
  imports: [
    // 全局配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // 全局限流
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 10,
      },
      {
        name: 'medium',
        ttl: 60000,
        limit: 60,
      },
    ]),

    // 基础设施模块
    PrismaModule,

    // Sprint 1 模块
    AuthModule,
    UserModule,
    ProjectModule,
    SeasonModule,
    EpisodeModule,
    DashboardModule,

    // Sprint 2 模块
    ScriptModule,
    StoryboardModule,
    AssetModule,
    AiModelModule,
    TaskModule,
    StorageModule,
    EventsModule,

    // Sprint 3 模块
    SystemSettingModule,
    AuditLogModule,
    AssetLibraryModule,
    TaskCenterModule,

    // Sprint 4 模块
    AiProviderModule,
  ],
  controllers: [],
  providers: [
    // 全局异常过滤器
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    // 全局响应转换拦截器
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    // 全局请求日志拦截器
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    // 全局限流守卫
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    // 全局审计日志拦截器
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditLogInterceptor,
    },
  ],
})
export class AppModule {}
