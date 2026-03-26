import { IsOptional, IsString, IsNumber, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateStoryboardDto {
  @ApiPropertyOptional({ description: '文生文模型 ID（覆盖集默认）' })
  @IsOptional()
  @IsUUID()
  modelId?: string;

  @ApiPropertyOptional({ description: '温度参数' })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiPropertyOptional({ description: '最大 token 数' })
  @IsOptional()
  @IsNumber()
  maxTokens?: number;

  @ApiPropertyOptional({ description: '额外指令' })
  @IsOptional()
  @IsString()
  additionalInstructions?: string;
}
