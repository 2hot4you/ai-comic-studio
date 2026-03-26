import { IsString, IsNotEmpty, IsOptional, IsEnum, IsArray, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum AssetType {
  CHARACTER = 'character',
  SCENE = 'scene',
  PROP = 'prop',
}

export class CreateAssetDto {
  @ApiProperty({ enum: AssetType, description: '资产类型' })
  @IsEnum(AssetType)
  @IsNotEmpty()
  type!: AssetType;

  @ApiProperty({ maxLength: 100, description: '资产名称' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiPropertyOptional({ description: '资产描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: '图片生成提示词' })
  @IsOptional()
  @IsString()
  imagePrompt?: string;

  @ApiPropertyOptional({ type: [String], description: '标签' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: '元数据 JSON' })
  @IsOptional()
  metadata?: Record<string, any>;
}
