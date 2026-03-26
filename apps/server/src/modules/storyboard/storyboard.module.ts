import { Module } from '@nestjs/common';
import { TaskModule } from '../task/task.module';
import { AiProviderModule } from '../ai-provider/ai-provider.module';
import { StoryboardController } from './storyboard.controller';
import { StoryboardService } from './storyboard.service';

@Module({
  imports: [TaskModule, AiProviderModule],
  controllers: [StoryboardController],
  providers: [StoryboardService],
  exports: [StoryboardService],
})
export class StoryboardModule {}
