import { IsString, IsOptional, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class SaveScriptDto {
  @ApiPropertyOptional({ description: '剧本内容（富文本 JSON）' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ description: '剧本纯文本内容' })
  @IsOptional()
  @IsString()
  contentText?: string;

  @ApiPropertyOptional({ description: '字数统计' })
  @IsOptional()
  @IsInt()
  @Min(0)
  wordCount?: number;
}
