import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { ProjectModule } from '../project/project.module';

@Module({
  imports: [ProjectModule],
  controllers: [DashboardController],
})
export class DashboardModule {}
