import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProjectService } from './project.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { UserPayload } from '../auth/strategies/jwt.strategy';

@ApiTags('项目')
@Controller('projects')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  @ApiOperation({ summary: '项目列表（分页、搜索、排序）' })
  async findAll(
    @Query() query: PaginationDto,
    @CurrentUser() user: UserPayload,
  ) {
    return this.projectService.findAll(query, user.id, user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: '项目详情' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.projectService.findOne(id);
  }

  @Get(':id/stats')
  @ApiOperation({ summary: '项目统计数据' })
  async getStats(@Param('id', ParseUUIDPipe) id: string) {
    return this.projectService.getStats(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建项目' })
  async create(
    @Body() dto: CreateProjectDto,
    @CurrentUser() user: UserPayload,
  ) {
    return this.projectService.create(dto, user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新项目' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectDto,
    @CurrentUser() user: UserPayload,
  ) {
    return this.projectService.update(id, dto, user.id, user.role);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除项目' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: UserPayload,
  ) {
    return this.projectService.remove(id, user.id, user.role);
  }
}
