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
import { SeasonService } from './season.service';
import { CreateSeasonDto } from './dto/create-season.dto';
import { UpdateSeasonDto } from './dto/update-season.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('季')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SeasonController {
  constructor(private readonly seasonService: SeasonService) {}

  @Get('projects/:projectId/seasons')
  @ApiOperation({ summary: '获取项目的季列表（含集）' })
  async findAllByProject(
    @Param('projectId', ParseUUIDPipe) projectId: string,
  ) {
    return this.seasonService.findAllByProject(projectId);
  }

  @Post('projects/:projectId/seasons')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '创建季' })
  async create(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateSeasonDto,
  ) {
    return this.seasonService.create(projectId, dto);
  }

  @Put('seasons/:id')
  @ApiOperation({ summary: '更新季' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSeasonDto,
  ) {
    return this.seasonService.update(id, dto);
  }

  @Delete('seasons/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除季' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.seasonService.remove(id);
  }

  @Put('seasons/:id/sort')
  @ApiOperation({ summary: '调整集排序' })
  async updateEpisodeSort(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { episodeIds: string[] },
  ) {
    return this.seasonService.updateEpisodeSort(id, body.episodeIds);
  }
}
