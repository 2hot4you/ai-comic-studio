import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TaskService } from './task.service';
import { QueryTaskDto } from './dto/query-task.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('任务队列')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Get()
  @ApiOperation({ summary: '任务列表' })
  async findAll(
    @Query() query: QueryTaskDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.taskService.findAll(query, userId);
  }

  @Get('stats')
  @ApiOperation({ summary: '任务统计' })
  async stats(@CurrentUser('id') userId: string) {
    return this.taskService.stats(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '任务详情' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.taskService.findOne(id, userId);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: '取消任务' })
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.taskService.cancel(id, userId);
  }

  @Post(':id/retry')
  @ApiOperation({ summary: '重试任务' })
  async retry(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.taskService.retry(id, userId);
  }
}
