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
import { AiModelService } from './ai-model.service';
import { CreateAiModelDto } from './dto/create-ai-model.dto';
import { UpdateAiModelDto } from './dto/update-ai-model.dto';
import { QueryAiModelDto } from './dto/query-ai-model.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('AI 模型管理')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AiModelController {
  constructor(private readonly aiModelService: AiModelService) {}

  // ==================== Admin 端点 ====================

  @Get('admin/models')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '模型列表（按 type 分组）' })
  async findAll(@Query() query: QueryAiModelDto) {
    return this.aiModelService.findAll(query);
  }

  @Post('admin/models')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '添加模型' })
  async create(@Body() dto: CreateAiModelDto) {
    return this.aiModelService.create(dto);
  }

  @Get('admin/models/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '模型详情' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.aiModelService.findOne(id);
  }

  @Put('admin/models/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '编辑模型' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAiModelDto,
  ) {
    return this.aiModelService.update(id, dto);
  }

  @Delete('admin/models/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除模型' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.aiModelService.remove(id);
  }

  @Post('admin/models/:id/test')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '测试模型连接' })
  async testConnection(@Param('id', ParseUUIDPipe) id: string) {
    return this.aiModelService.testConnection(id);
  }

  @Put('admin/models/:id/default')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '设为默认模型' })
  async setDefault(@Param('id', ParseUUIDPipe) id: string) {
    return this.aiModelService.setDefault(id);
  }

  @Put('admin/models/:id/status')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '启用/禁用模型' })
  async toggle(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { isEnabled: boolean },
  ) {
    return this.aiModelService.toggle(id, body?.isEnabled);
  }

  // ==================== 普通用户端点 ====================

  @Get('models/available')
  @ApiOperation({ summary: '获取可用模型列表' })
  async findAvailable(@Query() query: QueryAiModelDto) {
    return this.aiModelService.findAvailable(query);
  }
}
