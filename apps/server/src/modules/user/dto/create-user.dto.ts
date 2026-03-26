import {
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Matches,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ description: '用户名，仅允许英文/数字/下划线，3-20 字符' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(20)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: '用户名仅允许英文、数字和下划线',
  })
  username!: string;

  @ApiProperty({ description: '显示名称，1-30 字符' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(30)
  displayName!: string;

  @ApiProperty({ description: '初始密码，至少 8 字符，包含字母和数字' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, {
    message: '密码必须包含字母和数字',
  })
  password!: string;

  @ApiPropertyOptional({ description: '角色', enum: ['admin', 'member'], default: 'member' })
  @IsOptional()
  @IsEnum(['admin', 'member'])
  role?: string = 'member';
}
