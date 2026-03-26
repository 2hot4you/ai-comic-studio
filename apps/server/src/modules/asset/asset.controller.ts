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
import { AssetService } from './asset.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { QueryAssetDto } from './dto/query-asset.dto';
import { GenerateImageDto } from './dto/generate-image.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('资产')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @Get('episodes/:eid/assets')
  @ApiOperation({ summary: '集内资产列表' })
  async findByEpisode(
    @Param('eid', ParseUUIDPipe) eid: string,
    @Query('type') type?: string,
  ) {
    return this.assetService.findByEpisode(eid, type);
  }

  @Post('episodes/:eid/assets')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '手动添加资产' })
  async create(
    @Param('eid', ParseUUIDPipe) eid: string,
    @Body() dto: CreateAssetDto,
  ) {
    return this.assetService.create(eid, dto);
  }

  @Get('assets/:id')
  @ApiOperation({ summary: '资产详情（含版本列表）' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetService.findOne(id);
  }

  @Put('assets/:id')
  @ApiOperation({ summary: '更新资产' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAssetDto,
  ) {
    return this.assetService.update(id, dto);
  }

  @Delete('assets/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除资产' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetService.remove(id);
  }

  @Put('assets/:id/confirm')
  @ApiOperation({ summary: '确认资产' })
  async confirm(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetService.confirm(id);
  }

  @Get('assets/:id/versions')
  @ApiOperation({ summary: '资产图片版本列表' })
  async findVersions(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetService.findVersions(id);
  }

  @Put('assets/:id/versions/:vid/select')
  @ApiOperation({ summary: '选择某个版本' })
  async selectVersion(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('vid', ParseUUIDPipe) vid: string,
  ) {
    return this.assetService.selectVersion(id, vid);
  }

  @Get('asset-library')
  @ApiOperation({ summary: '全局资产库列表' })
  async findLibrary(@Query() query: QueryAssetDto) {
    return this.assetService.findLibrary(query);
  }

  // ==================== Sprint 4: AI 生图 ====================

  @Post('assets/:id/generate-image')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: '资产 AI 生图（异步任务）' })
  async generateImage(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: GenerateImageDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.assetService.generateImage(id, dto, userId);
  }
}
