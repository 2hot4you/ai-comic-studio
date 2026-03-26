import { IsArray, ValidateNested, IsUUID, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class SortItemDto {
  @ApiProperty({ description: '分镜ID' })
  @IsUUID('4')
  id!: string;

  @ApiProperty({ description: '排序序号' })
  @IsInt()
  @Min(0)
  sortOrder!: number;
}

export class SortStoryboardsDto {
  @ApiProperty({ description: '排序项列表', type: [SortItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SortItemDto)
  items!: SortItemDto[];
}
