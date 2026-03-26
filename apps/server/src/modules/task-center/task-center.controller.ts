import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TaskCenterService } from './task-center.service';
import { QueryTaskCenterDto } from './dto/query-task-center.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditLog, AuditLogInterceptor } from '../../common/interceptors/audit-log.interceptor';

@ApiTags('任务中心（管理员）')
@Controller('admin/tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@UseInterceptors(AuditLogInterceptor)
@ApiBearerAuth()
export class TaskCenterController {
  constructor(private readonly taskCenterService: TaskCenterService) {}

  @Get()
  @ApiOperation({ summary: '全局任务列表（管理员）' })
  async findAll(@Query() query: QueryTaskCenterDto) {
    return this.taskCenterService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: '全局任务统计' })
  async stats() {
    return this.taskCenterService.stats();
  }

  @Post(':id/cancel')
  @AuditLog({ module: 'task', action: 'admin_cancel', targetType: 'task' })
  @ApiOperation({ summary: '管理员取消任务' })
  async cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.taskCenterService.cancel(id);
  }

  @Post(':id/retry')
  @AuditLog({ module: 'task', action: 'admin_retry', targetType: 'task' })
  @ApiOperation({ summary: '管理员重试任务' })
  async retry(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.taskCenterService.retry(id, userId);
  }
}
