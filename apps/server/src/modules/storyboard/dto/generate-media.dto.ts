import { IsOptional, IsString, IsNumber, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateVideoDto {
  @ApiPropertyOptional({ description: '图生视频模型 ID（覆盖系统默认）' })
  @IsOptional()
  @IsUUID()
  modelId?: string;

  @ApiPropertyOptional({ description: '运动描述' })
  @IsOptional()
  @IsString()
  prompt?: string;

  @ApiPropertyOptional({ description: '视频时长（秒）' })
  @IsOptional()
  @IsNumber()
  duration?: number;
}

export class GenerateVoiceoverDto {
  @ApiPropertyOptional({ description: 'TTS 模型 ID（覆盖系统默认）' })
  @IsOptional()
  @IsUUID()
  modelId?: string;

  @ApiPropertyOptional({ description: '音色 ID' })
  @IsOptional()
  @IsString()
  voice?: string;

  @ApiPropertyOptional({ description: '语速' })
  @IsOptional()
  @IsNumber()
  speed?: number;
}

export class BatchGenerateVideosDto {
  @ApiPropertyOptional({ description: '图生视频模型 ID（覆盖系统默认）' })
  @IsOptional()
  @IsUUID()
  videoModelId?: string;

  @ApiPropertyOptional({ description: '默认运动描述' })
  @IsOptional()
  @IsString()
  defaultPrompt?: string;

  @ApiPropertyOptional({ description: '默认视频时长（秒）' })
  @IsOptional()
  @IsNumber()
  duration?: number;
}
