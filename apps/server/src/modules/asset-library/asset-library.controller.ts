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
import { AssetLibraryService } from './asset-library.service';
import { QueryAssetLibraryDto } from './dto/query-asset-library.dto';
import { AddTagDto } from './dto/add-tag.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('全局资产库')
@Controller('asset-library')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AssetLibraryController {
  constructor(private readonly assetLibraryService: AssetLibraryService) {}

  @Get()
  @ApiOperation({ summary: '全局资产库列表' })
  async findAll(@Query() query: QueryAssetLibraryDto) {
    return this.assetLibraryService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: '全局资产统计' })
  async stats() {
    return this.assetLibraryService.stats();
  }

  @Get(':id')
  @ApiOperation({ summary: '资产详情' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetLibraryService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新资产' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: { name?: string; description?: string; imagePrompt?: string; tags?: string[] },
  ) {
    return this.assetLibraryService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除资产' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetLibraryService.remove(id);
  }

  @Get(':id/usage')
  @ApiOperation({ summary: '资产使用记录' })
  async usage(@Param('id', ParseUUIDPipe) id: string) {
    return this.assetLibraryService.getUsage(id);
  }

  @Post(':id/tags')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '给资产添加标签' })
  async addTags(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddTagDto,
  ) {
    return this.assetLibraryService.addTags(id, dto.tags);
  }

  @Delete(':id/tags')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '删除资产标签' })
  async removeTags(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: { tags: string[] },
  ) {
    return this.assetLibraryService.removeTags(id, dto.tags);
  }
}
