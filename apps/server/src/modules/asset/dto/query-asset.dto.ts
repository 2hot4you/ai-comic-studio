import { IsOptional, IsEnum, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { AssetType } from './create-asset.dto';

export class QueryAssetDto extends PaginationDto {
  @ApiPropertyOptional({ enum: AssetType, description: '资产类型筛选' })
  @IsOptional()
  @IsEnum(AssetType)
  type?: AssetType;

  @ApiPropertyOptional({ description: '项目 ID（资产库用）' })
  @IsOptional()
  @IsUUID()
  projectId?: string;
}
