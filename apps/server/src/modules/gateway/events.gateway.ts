import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/',
})
export class EventsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(EventsGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  afterInit(server: Server) {
    // JWT 认证中间件
    server.use(async (socket: AuthenticatedSocket, next) => {
      try {
        const token = socket.handshake.auth?.token;
        if (!token) {
          return next(new Error('Authentication token required'));
        }

        const payload = await this.jwtService.verifyAsync(token, {
          secret: this.configService.get<string>('JWT_SECRET'),
        });

        socket.userId = payload.sub || payload.id;
        next();
      } catch (err) {
        next(new Error('Invalid or expired token'));
      }
    });

    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: AuthenticatedSocket) {
    if (client.userId) {
      // 加入用户专属房间
      client.join(`user:${client.userId}`);
      this.logger.log(`Client connected: ${client.id} (user: ${client.userId})`);
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.logger.log(`Client disconnected: ${client.id} (user: ${client.userId})`);
  }

  // ==================== 客户端事件 ====================

  @SubscribeMessage('join:episode')
  handleJoinEpisode(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() episodeId: string,
  ) {
    if (episodeId) {
      client.join(`episode:${episodeId}`);
      this.logger.debug(`Client ${client.id} joined episode:${episodeId}`);
      return { event: 'join:episode', data: { episodeId, joined: true } };
    }
  }

  @SubscribeMessage('leave:episode')
  handleLeaveEpisode(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() episodeId: string,
  ) {
    if (episodeId) {
      client.leave(`episode:${episodeId}`);
      this.logger.debug(`Client ${client.id} left episode:${episodeId}`);
      return { event: 'leave:episode', data: { episodeId, left: true } };
    }
  }

  // ==================== 服务端推送方法 ====================

  /**
   * 推送到指定用户
   */
  emitToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  /**
   * 推送到指定集（episode）
   */
  emitToEpisode(episodeId: string, event: string, data: any) {
    this.server.to(`episode:${episodeId}`).emit(event, data);
  }

  /**
   * 推送任务进度
   */
  emitTaskProgress(userId: string, taskId: string, progress: number, status: string) {
    this.emitToUser(userId, 'task:progress', { taskId, progress, status });
  }

  /**
   * 推送任务完成
   */
  emitTaskCompleted(userId: string, taskId: string, result: any) {
    this.emitToUser(userId, 'task:completed', { taskId, result });
  }

  /**
   * 推送任务失败
   */
  emitTaskFailed(userId: string, taskId: string, error: string) {
    this.emitToUser(userId, 'task:failed', { taskId, error });
  }
}
