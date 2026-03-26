import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { UserPayload } from '../auth/strategies/jwt.strategy';
import { ProjectService } from '../project/project.service';

@ApiTags('仪表盘')
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DashboardController {
  constructor(private readonly projectService: ProjectService) {}

  @Get('stats')
  @ApiOperation({ summary: '仪表盘统计数据' })
  async getStats(@CurrentUser() user: UserPayload) {
    return this.projectService.getDashboardStats(user.id, user.role);
  }
}
