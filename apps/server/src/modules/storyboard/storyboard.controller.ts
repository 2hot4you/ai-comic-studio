import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { StoryboardService } from './storyboard.service';
import { CreateStoryboardDto } from './dto/create-storyboard.dto';
import { UpdateStoryboardDto } from './dto/update-storyboard.dto';
import { SortStoryboardsDto } from './dto/sort-storyboards.dto';
import {
  GenerateVideoDto,
  GenerateVoiceoverDto,
  BatchGenerateVideosDto,
} from './dto/generate-media.dto';

@ApiTags('分镜')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class StoryboardController {
  constructor(private readonly storyboardService: StoryboardService) {}

  @Get('episodes/:eid/storyboards')
  @ApiOperation({ summary: '获取分镜列表' })
  findAll(@Param('eid', ParseUUIDPipe) eid: string) {
    return this.storyboardService.findAll(eid);
  }

  @Post('episodes/:eid/storyboards')
  @ApiOperation({ summary: '创建分镜' })
  create(
    @Param('eid', ParseUUIDPipe) eid: string,
    @Body() dto: CreateStoryboardDto,
  ) {
    return this.storyboardService.create(eid, dto);
  }

  @Put('storyboards/:id')
  @ApiOperation({ summary: '更新分镜' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStoryboardDto,
  ) {
    return this.storyboardService.update(id, dto);
  }

  @Delete('storyboards/:id')
  @ApiOperation({ summary: '删除分镜' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.storyboardService.remove(id);
  }

  @Put('episodes/:eid/storyboards/sort')
  @ApiOperation({ summary: '调整分镜排序' })
  sort(
    @Param('eid', ParseUUIDPipe) eid: string,
    @Body() dto: SortStoryboardsDto,
  ) {
    return this.storyboardService.sort(eid, dto);
  }

  // ==================== Sprint 4: AI 生成 ====================

  @Post('storyboards/:id/generate-video')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: '分镜生视频（异步任务）' })
  generateVideo(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: GenerateVideoDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.storyboardService.generateVideo(id, dto, userId);
  }

  @Post('storyboards/:id/generate-voiceover')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: '配音生成（异步任务）' })
  generateVoiceover(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: GenerateVoiceoverDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.storyboardService.generateVoiceover(id, dto, userId);
  }

  @Post('episodes/:eid/batch-generate-videos')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: '批量生成视频（异步任务）' })
  batchGenerateVideos(
    @Param('eid', ParseUUIDPipe) eid: string,
    @Body() dto: BatchGenerateVideosDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.storyboardService.batchGenerateVideos(eid, dto, userId);
  }
}
