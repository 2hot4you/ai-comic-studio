import { Module } from '@nestjs/common';
import { TaskCenterController } from './task-center.controller';
import { TaskCenterService } from './task-center.service';
import { TaskModule } from '../task/task.module';

@Module({
  imports: [TaskModule],
  controllers: [TaskCenterController],
  providers: [TaskCenterService],
})
export class TaskCenterModule {}
