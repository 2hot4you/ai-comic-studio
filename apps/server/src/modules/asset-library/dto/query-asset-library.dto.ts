import { IsOptional, IsEnum, IsUUID, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { AssetType } from '../../asset/dto/create-asset.dto';

export class QueryAssetLibraryDto extends PaginationDto {
  @ApiPropertyOptional({ enum: AssetType, description: '资产类型筛选' })
  @IsOptional()
  @IsEnum(AssetType)
  type?: AssetType;

  @ApiPropertyOptional({ description: '标签筛选（逗号分隔）' })
  @IsOptional()
  @IsString()
  tags?: string;

  @ApiPropertyOptional({ description: '项目 ID' })
  @IsOptional()
  @IsUUID()
  projectId?: string;
}
