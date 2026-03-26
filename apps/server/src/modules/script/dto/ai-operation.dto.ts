import { IsOptional, IsString, IsNumber, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AiRewriteDto {
  @ApiProperty({ description: '改写指令' })
  @IsString()
  instruction!: string;

  @ApiPropertyOptional({ description: '文生文模型 ID' })
  @IsOptional()
  @IsUUID()
  modelId?: string;

  @ApiPropertyOptional({ description: '温度参数' })
  @IsOptional()
  @IsNumber()
  temperature?: number;
}

export class AiContinueDto {
  @ApiPropertyOptional({ description: '续写提示' })
  @IsOptional()
  @IsString()
  hint?: string;

  @ApiPropertyOptional({ description: '文生文模型 ID' })
  @IsOptional()
  @IsUUID()
  modelId?: string;

  @ApiPropertyOptional({ description: '温度参数' })
  @IsOptional()
  @IsNumber()
  temperature?: number;
}
