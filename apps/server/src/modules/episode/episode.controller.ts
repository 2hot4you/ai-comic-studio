import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EpisodeService } from './episode.service';
import { CreateEpisodeDto } from './dto/create-episode.dto';
import { UpdateEpisodeDto } from './dto/update-episode.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('集')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EpisodeController {
  constructor(private readonly episodeService: EpisodeService) {}

  @Post('seasons/:seasonId/episodes')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建集' })
  async create(
    @Param('seasonId', ParseUUIDPipe) seasonId: string,
    @Body() dto: CreateEpisodeDto,
  ) {
    return this.episodeService.create(seasonId, dto);
  }

  @Get('episodes/:id')
  @ApiOperation({ summary: '集详情' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.episodeService.findOne(id);
  }

  @Put('episodes/:id')
  @ApiOperation({ summary: '更新集（含配置）' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEpisodeDto,
  ) {
    return this.episodeService.update(id, dto);
  }

  @Delete('episodes/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除集' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.episodeService.remove(id);
  }
}
