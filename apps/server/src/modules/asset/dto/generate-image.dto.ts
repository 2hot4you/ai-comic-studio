import { IsOptional, IsString, IsNumber, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateImageDto {
  @ApiPropertyOptional({ description: '文生图模型 ID（覆盖系统默认）' })
  @IsOptional()
  @IsUUID()
  modelId?: string;

  @ApiPropertyOptional({ description: '图片提示词（覆盖资产 imagePrompt）' })
  @IsOptional()
  @IsString()
  prompt?: string;

  @ApiPropertyOptional({ description: '反向提示词' })
  @IsOptional()
  @IsString()
  negativePrompt?: string;

  @ApiPropertyOptional({ description: '宽度' })
  @IsOptional()
  @IsNumber()
  width?: number;

  @ApiPropertyOptional({ description: '高度' })
  @IsOptional()
  @IsNumber()
  height?: number;
}
