import {
  IsString,
  IsOptional,
  MaxLength,
  IsInt,
  Min,
  Max,
  IsEnum,
  IsObject,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateEpisodeDto {
  @ApiPropertyOptional({ description: '集标题', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  title?: string;

  @ApiPropertyOptional({ description: '排序序号' })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ description: '创作模式', enum: ['standard', 'advanced'] })
  @IsOptional()
  @IsEnum(['standard', 'advanced'])
  creationMode?: string;

  @ApiPropertyOptional({ description: '输出语言' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  outputLanguage?: string;

  @ApiPropertyOptional({ description: '画面比例', enum: ['16:9', '9:16', '4:3', '1:1'] })
  @IsOptional()
  @IsEnum(['16:9', '9:16', '4:3', '1:1'])
  aspectRatio?: string;

  @ApiPropertyOptional({ description: '目标时长（秒）', minimum: 10, maximum: 600 })
  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(600)
  targetDuration?: number;

  @ApiPropertyOptional({ description: '视觉风格 JSON' })
  @IsOptional()
  @IsObject()
  visualStyle?: Record<string, unknown>;

  @ApiPropertyOptional({ description: '分镜生成模型 ID' })
  @IsOptional()
  @IsString()
  storyboardModelId?: string;
}
