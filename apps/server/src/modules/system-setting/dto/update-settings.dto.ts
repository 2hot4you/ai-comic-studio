import { IsOptional, IsString, IsInt, Min, Max, MaxLength, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum StorageType {
  LOCAL = 'local',
  S3 = 's3',
  OSS = 'oss',
}

export class UpdateSettingsDto {
  @ApiPropertyOptional({ description: '站点名称', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  siteName?: string;

  @ApiPropertyOptional({ description: 'Logo URL', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  logoUrl?: string;

  @ApiPropertyOptional({ description: '存储类型', enum: StorageType })
  @IsOptional()
  @IsEnum(StorageType)
  storageType?: StorageType;

  @ApiPropertyOptional({ description: '最大并发任务数', minimum: 1, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  maxConcurrentTasks?: number;

  @ApiPropertyOptional({ description: '默认视觉风格', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  defaultVisualStyle?: string;

  @ApiPropertyOptional({ description: '默认输出语言', maxLength: 10 })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  defaultLanguage?: string;

  @ApiPropertyOptional({ description: '默认宽高比', maxLength: 10 })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  defaultAspectRatio?: string;
}
