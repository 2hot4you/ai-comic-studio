import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  Sse,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { ScriptService } from './script.service';
import { SaveScriptDto } from './dto/save-script.dto';
import { GenerateStoryboardDto } from './dto/generate-storyboard.dto';
import { AiRewriteDto, AiContinueDto } from './dto/ai-operation.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('剧本')
@Controller('episodes/:eid/script')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ScriptController {
  constructor(private readonly scriptService: ScriptService) {}

  @Get()
  @ApiOperation({ summary: '获取剧本（不存在则自动创建）' })
  async getScript(@Param('eid', ParseUUIDPipe) eid: string) {
    return this.scriptService.getOrCreate(eid);
  }

  @Put()
  @ApiOperation({ summary: '保存剧本（自动保存）' })
  async saveScript(
    @Param('eid', ParseUUIDPipe) eid: string,
    @Body() dto: SaveScriptDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.scriptService.save(eid, dto, userId);
  }

  @Get('versions')
  @ApiOperation({ summary: '剧本版本历史' })
  async getVersions(@Param('eid', ParseUUIDPipe) eid: string) {
    return this.scriptService.getVersions(eid);
  }

  @Put('restore/:vid')
  @ApiOperation({ summary: '恢复历史版本' })
  async restoreVersion(
    @Param('eid', ParseUUIDPipe) eid: string,
    @Param('vid', ParseUUIDPipe) vid: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.scriptService.restore(eid, vid, userId);
  }

  // ==================== Sprint 4: AI 流式端点 ====================

  @Post('generate-storyboard')
  @Sse()
  @ApiOperation({ summary: '分镜生成（SSE 流式）' })
  generateStoryboard(
    @Param('eid', ParseUUIDPipe) eid: string,
    @Body() dto: GenerateStoryboardDto,
    @CurrentUser('id') userId: string,
  ): Observable<MessageEvent> {
    return this.scriptService.generateStoryboardStream(eid, dto, userId);
  }

  @Post('ai-rewrite')
  @Sse()
  @ApiOperation({ summary: '剧本 AI 改写（SSE 流式）' })
  aiRewrite(
    @Param('eid', ParseUUIDPipe) eid: string,
    @Body() dto: AiRewriteDto,
    @CurrentUser('id') userId: string,
  ): Observable<MessageEvent> {
    return this.scriptService.aiRewriteStream(eid, dto, userId);
  }

  @Post('ai-continue')
  @Sse()
  @ApiOperation({ summary: '剧本 AI 续写（SSE 流式）' })
  aiContinue(
    @Param('eid', ParseUUIDPipe) eid: string,
    @Body() dto: AiContinueDto,
    @CurrentUser('id') userId: string,
  ): Observable<MessageEvent> {
    return this.scriptService.aiContinueStream(eid, dto, userId);
  }
}
