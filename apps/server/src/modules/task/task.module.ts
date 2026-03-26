import { Module } from '@nestjs/common';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { AiProviderModule } from '../ai-provider/ai-provider.module';
import { StorageModule } from '../storage/storage.module';
import { EventsModule } from '../gateway/events.module';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';
import { TaskProcessor } from './task.processor';
import { AI_GENERATION_QUEUE } from './task.constants';

@Module({
  imports: [AiProviderModule, StorageModule, EventsModule],
  controllers: [TaskController],
  providers: [
    {
      provide: Queue,
      useFactory: () => {
        const connection = new IORedis(
          process.env.REDIS_URL || 'redis://localhost:6379',
          { maxRetriesPerRequest: null },
        );
        return new Queue(AI_GENERATION_QUEUE, { connection });
      },
    },
    TaskService,
    TaskProcessor,
  ],
  exports: [TaskService],
})
export class TaskModule {}
