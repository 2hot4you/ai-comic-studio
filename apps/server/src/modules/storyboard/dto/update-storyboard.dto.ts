import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  IsUUID,
  IsObject,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateStoryboardDto {
  @ApiPropertyOptional({ description: '场景描述' })
  @IsOptional()
  @IsString()
  sceneDescription?: string;

  @ApiPropertyOptional({ description: '镜头运动', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  cameraMovement?: string;

  @ApiPropertyOptional({ description: '对白（JSON）', type: Object })
  @IsOptional()
  @IsObject()
  dialogue?: Record<string, any>;

  @ApiPropertyOptional({ description: '动作描述' })
  @IsOptional()
  @IsString()
  actionDescription?: string;

  @ApiPropertyOptional({ description: '时长（秒）' })
  @IsOptional()
  @IsNumber()
  @Min(0.1)
  duration?: number;

  @ApiPropertyOptional({ description: '状态', maxLength: 15 })
  @IsOptional()
  @IsString()
  @MaxLength(15)
  status?: string;

  @ApiPropertyOptional({ description: '视频模型ID' })
  @IsOptional()
  @IsUUID('4')
  videoModelId?: string;

  @ApiPropertyOptional({ description: '视频配置（JSON）', type: Object })
  @IsOptional()
  @IsObject()
  videoConfig?: Record<string, any>;

  @ApiPropertyOptional({ description: '配音配置（JSON）', type: Object })
  @IsOptional()
  @IsObject()
  voiceoverConfig?: Record<string, any>;

  @ApiPropertyOptional({
    description: '关联资产ID列表（传入时将替换全部关联）',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  assetIds?: string[];
}
