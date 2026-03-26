import { IsOptional, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { AiModelType } from './create-ai-model.dto';

export class QueryAiModelDto {
  @ApiPropertyOptional({ description: '按类型筛选', enum: AiModelType })
  @IsOptional()
  @IsEnum(AiModelType)
  type?: AiModelType;
}
