import { IsOptional, IsString, IsUUID, IsDateString, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export enum AuditModule {
  PROJECT = 'project',
  SEASON = 'season',
  EPISODE = 'episode',
  ASSET = 'asset',
  USER = 'user',
  SETTINGS = 'settings',
  AI_MODEL = 'ai_model',
  TASK = 'task',
  SCRIPT = 'script',
  STORYBOARD = 'storyboard',
}

export class QueryAuditLogDto extends PaginationDto {
  @ApiPropertyOptional({ description: '操作用户 ID' })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({ description: '模块', enum: AuditModule })
  @IsOptional()
  @IsEnum(AuditModule)
  module?: AuditModule;

  @ApiPropertyOptional({ description: '操作类型（如 create, update, delete）' })
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional({ description: '开始时间 (ISO 8601)' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束时间 (ISO 8601)' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
