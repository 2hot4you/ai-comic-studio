import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SystemSettingService } from './system-setting.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditLog, AuditLogInterceptor } from '../../common/interceptors/audit-log.interceptor';

@ApiTags('系统设置（管理员）')
@Controller('admin/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@UseInterceptors(AuditLogInterceptor)
@ApiBearerAuth()
export class SystemSettingController {
  constructor(private readonly systemSettingService: SystemSettingService) {}

  @Get()
  @ApiOperation({ summary: '获取所有系统设置' })
  async findAll() {
    return this.systemSettingService.findAll();
  }

  @Put()
  @AuditLog({ module: 'settings', action: 'update' })
  @ApiOperation({ summary: '批量更新系统设置' })
  async update(
    @Body() dto: UpdateSettingsDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.systemSettingService.update(dto, userId);
  }

  @Post('test-storage')
  @ApiOperation({ summary: '测试存储连接' })
  async testStorage() {
    return this.systemSettingService.testStorageConnection();
  }
}
