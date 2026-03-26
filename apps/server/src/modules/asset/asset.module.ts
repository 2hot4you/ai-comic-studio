import { Module } from '@nestjs/common';
import { TaskModule } from '../task/task.module';
import { AiProviderModule } from '../ai-provider/ai-provider.module';
import { AssetController } from './asset.controller';
import { AssetService } from './asset.service';

@Module({
  imports: [TaskModule, AiProviderModule],
  controllers: [AssetController],
  providers: [AssetService],
  exports: [AssetService],
})
export class AssetModule {}
