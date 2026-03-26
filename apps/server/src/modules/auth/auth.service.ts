import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import type { JwtPayload } from './strategies/jwt.strategy';

const LOGIN_FAIL_LIMIT = 5;
const LOCK_DURATION_MINUTES = 15;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (!user) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID_CREDENTIALS',
        message: '用户名或密码错误',
      });
    }

    // 检查是否被禁用
    if (user.status === 'disabled') {
      throw new UnauthorizedException({
        code: 'AUTH_ACCOUNT_DISABLED',
        message: '账号已被禁用，请联系管理员',
      });
    }

    // 检查是否被锁定
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainMinutes = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 60000,
      );
      throw new UnauthorizedException({
        code: 'AUTH_ACCOUNT_LOCKED',
        message: `账号已临时锁定，请 ${remainMinutes} 分钟后重试或联系管理员`,
      });
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      // 增加失败计数
      const newFailCount = user.loginFailCount + 1;
      const updateData: Record<string, unknown> = {
        loginFailCount: newFailCount,
      };

      if (newFailCount >= LOGIN_FAIL_LIMIT) {
        updateData.lockedUntil = new Date(
          Date.now() + LOCK_DURATION_MINUTES * 60 * 1000,
        );
        updateData.loginFailCount = 0;
      }

      await this.prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });

      if (newFailCount >= LOGIN_FAIL_LIMIT) {
        throw new UnauthorizedException({
          code: 'AUTH_ACCOUNT_LOCKED',
          message: `连续登录失败 ${LOGIN_FAIL_LIMIT} 次，账号已锁定 ${LOCK_DURATION_MINUTES} 分钟`,
        });
      }

      throw new UnauthorizedException({
        code: 'AUTH_INVALID_CREDENTIALS',
        message: '用户名或密码错误',
      });
    }

    // 登录成功，清除失败计数
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        loginFailCount: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    // 生成 Token
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };

    const accessTokenExpiresIn = dto.rememberMe ? '30d' : '24h';
    const refreshTokenExpiresIn = dto.rememberMe ? '60d' : '7d';

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: accessTokenExpiresIn,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>(
        'JWT_REFRESH_SECRET',
        'default-refresh-secret',
      ),
      expiresIn: refreshTokenExpiresIn,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
        status: user.status,
        avatarUrl: user.avatarUrl,
        forcePasswordChange: user.forcePasswordChange,
      },
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
          'default-refresh-secret',
        ),
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, username: true, role: true, status: true },
      });

      if (!user || user.status === 'disabled') {
        throw new UnauthorizedException('用户不存在或已被禁用');
      }

      const newPayload: JwtPayload = {
        sub: user.id,
        username: user.username,
        role: user.role,
      };

      const accessToken = this.jwtService.sign(newPayload, {
        expiresIn: '24h',
      });

      return { accessToken };
    } catch {
      throw new UnauthorizedException({
        code: 'AUTH_TOKEN_EXPIRED',
        message: 'Refresh Token 无效或已过期',
      });
    }
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        status: true,
        avatarUrl: true,
        forcePasswordChange: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    return user;
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    const isOldPasswordValid = await bcrypt.compare(
      dto.oldPassword,
      user.passwordHash,
    );

    if (!isOldPasswordValid) {
      throw new ForbiddenException({
        code: 'AUTH_INVALID_CREDENTIALS',
        message: '旧密码不正确',
      });
    }

    const newPasswordHash = await bcrypt.hash(dto.newPassword, 12);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: newPasswordHash,
        forcePasswordChange: false,
      },
    });

    return { message: '密码修改成功' };
  }
}
