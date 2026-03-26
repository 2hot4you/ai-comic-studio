import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsEnum, IsObject, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum AiModelType {
  TEXT2TEXT = 'text2text',
  TEXT2IMAGE = 'text2image',
  IMAGE2VIDEO = 'image2video',
  TTS = 'tts',
  IMAGE_UNDERSTANDING = 'image_understanding',
}

export class CreateAiModelDto {
  @ApiProperty({ description: '模型名称', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiProperty({ description: '模型类型', enum: AiModelType })
  @IsEnum(AiModelType)
  @IsNotEmpty()
  type!: AiModelType;

  @ApiProperty({ description: '供应商', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  provider!: string;

  @ApiProperty({ description: 'API 端点', maxLength: 500 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  endpoint!: string;

  @ApiProperty({ description: 'API Key' })
  @IsString()
  @IsNotEmpty()
  apiKey!: string;

  @ApiPropertyOptional({ description: '模型 ID', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  modelId?: string;

  @ApiPropertyOptional({ description: '默认参数（JSON）' })
  @IsOptional()
  @IsObject()
  defaultParams?: Record<string, any>;

  @ApiPropertyOptional({ description: '是否为默认模型', default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ description: '是否启用', default: true })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;
}
