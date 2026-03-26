import { Injectable, NotFoundException } from '@nestjs/common';
import { Observable, Subscriber } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';
import { AiProviderService } from '../ai-provider/ai-provider.service';
import { AiCapability } from '../ai-provider/types/ai-capability.enum';
import { SaveScriptDto } from './dto/save-script.dto';
import { GenerateStoryboardDto } from './dto/generate-storyboard.dto';
import { AiRewriteDto, AiContinueDto } from './dto/ai-operation.dto';

@Injectable()
export class ScriptService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiProviderService: AiProviderService,
  ) {}

  // ==================== 已有 CRUD 方法（不变）====================

  /**
   * 获取剧本，如果不存在则自动创建空剧本
   */
  async getOrCreate(episodeId: string) {
    const episode = await this.prisma.episode.findUnique({
      where: { id: episodeId },
    });

    if (!episode) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '集不存在',
      });
    }

    let script = await this.prisma.script.findFirst({
      where: { episodeId },
    });

    if (!script) {
      script = await this.prisma.script.create({
        data: {
          episodeId,
          content: null,
          contentText: null,
          wordCount: 0,
          version: 1,
        },
      });
    }

    return script;
  }

  /**
   * 保存剧本，同时创建版本历史记录
   */
  async save(episodeId: string, dto: SaveScriptDto, userId: string) {
    const script = await this.getOrCreate(episodeId);

    const newVersion = script.version + 1;

    const [updatedScript] = await this.prisma.$transaction([
      this.prisma.script.update({
        where: { id: script.id },
        data: {
          content: dto.content ?? script.content,
          contentText: dto.contentText ?? script.contentText,
          wordCount: dto.wordCount ?? script.wordCount,
          version: newVersion,
        },
      }),
      this.prisma.scriptVersion.create({
        data: {
          scriptId: script.id,
          content: dto.content ?? script.content ?? '',
          contentText: dto.contentText ?? script.contentText,
          wordCount: dto.wordCount ?? script.wordCount,
          version: newVersion,
          createdBy: userId,
        },
      }),
    ]);

    return updatedScript;
  }

  /**
   * 获取版本历史列表
   */
  async getVersions(episodeId: string) {
    const script = await this.prisma.script.findFirst({
      where: { episodeId },
    });

    if (!script) {
      return [];
    }

    const versions = await this.prisma.scriptVersion.findMany({
      where: { scriptId: script.id },
      orderBy: { version: 'desc' },
      select: {
        id: true,
        version: true,
        wordCount: true,
        createdBy: true,
        createdAt: true,
      },
    });

    return versions;
  }

  /**
   * 恢复历史版本
   */
  async restore(episodeId: string, versionId: string, userId: string) {
    const script = await this.prisma.script.findFirst({
      where: { episodeId },
    });

    if (!script) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '剧本不存在',
      });
    }

    const targetVersion = await this.prisma.scriptVersion.findUnique({
      where: { id: versionId },
    });

    if (!targetVersion || targetVersion.scriptId !== script.id) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '版本不存在',
      });
    }

    const newVersion = script.version + 1;

    const [updatedScript] = await this.prisma.$transaction([
      this.prisma.script.update({
        where: { id: script.id },
        data: {
          content: targetVersion.content,
          contentText: targetVersion.contentText,
          wordCount: targetVersion.wordCount,
          version: newVersion,
        },
      }),
      this.prisma.scriptVersion.create({
        data: {
          scriptId: script.id,
          content: targetVersion.content,
          contentText: targetVersion.contentText,
          wordCount: targetVersion.wordCount,
          version: newVersion,
          createdBy: userId,
        },
      }),
    ]);

    return updatedScript;
  }

  // ==================== AI 流式方法（Sprint 4 新增）====================

  /**
   * 分镜生成 — SSE 流式输出
   */
  generateStoryboardStream(
    episodeId: string,
    dto: GenerateStoryboardDto,
    userId: string,
  ): Observable<MessageEvent> {
    return new Observable<MessageEvent>((subscriber) => {
      this.doGenerateStoryboard(episodeId, dto, userId, subscriber).catch(
        (err) => {
          subscriber.next({
            data: JSON.stringify({
              type: 'error',
              error: err.message ?? 'Unknown error',
            }),
          } as MessageEvent);
          subscriber.complete();
        },
      );
    });
  }

  private async doGenerateStoryboard(
    episodeId: string,
    dto: GenerateStoryboardDto,
    _userId: string,
    subscriber: Subscriber<MessageEvent>,
  ) {
    const episode = await this.prisma.episode.findUnique({
      where: { id: episodeId },
      include: { scripts: true },
    });

    if (!episode) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '集不存在' });
    }

    const scriptText = episode.scripts[0]?.contentText ?? '';
    if (!scriptText.trim()) {
      throw new Error('剧本内容为空，请先编写剧本');
    }

    // 确定模型
    const modelId =
      dto.modelId ??
      episode.storyboardModelId ??
      (await this.aiProviderService.getDefaultModelId(AiCapability.TEXT_TO_TEXT));

    // 组装提示词
    const systemPrompt = this.buildStoryboardSystemPrompt(episode);
    const userMessage = dto.additionalInstructions
      ? `${scriptText}\n\n额外要求：${dto.additionalInstructions}`
      : scriptText;

    // 流式调用
    const stream = this.aiProviderService.streamText(modelId, {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: dto.temperature ?? 0.7,
      maxTokens: dto.maxTokens,
    });

    let fullContent = '';

    for await (const chunk of stream) {
      fullContent += chunk.delta;
      subscriber.next({
        data: JSON.stringify({ type: 'chunk', delta: chunk.delta }),
      } as MessageEvent);
    }

    // 尝试解析分镜 JSON
    let parsed: any = null;
    try {
      // 提取 JSON（可能被 markdown 代码块包裹）
      const jsonMatch = fullContent.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonStr = jsonMatch ? jsonMatch[1]!.trim() : fullContent.trim();
      parsed = JSON.parse(jsonStr);
    } catch {
      // 解析失败也返回原始内容，前端决定如何处理
      parsed = { rawContent: fullContent };
    }

    subscriber.next({
      data: JSON.stringify({ type: 'done', result: parsed }),
    } as MessageEvent);

    subscriber.complete();
  }

  /**
   * 剧本 AI 改写 — SSE 流式输出
   */
  aiRewriteStream(
    episodeId: string,
    dto: AiRewriteDto,
    userId: string,
  ): Observable<MessageEvent> {
    return new Observable<MessageEvent>((subscriber) => {
      this.doAiRewrite(episodeId, dto, userId, subscriber).catch((err) => {
        subscriber.next({
          data: JSON.stringify({
            type: 'error',
            error: err.message ?? 'Unknown error',
          }),
        } as MessageEvent);
        subscriber.complete();
      });
    });
  }

  private async doAiRewrite(
    episodeId: string,
    dto: AiRewriteDto,
    _userId: string,
    subscriber: Subscriber<MessageEvent>,
  ) {
    const script = await this.getOrCreate(episodeId);
    const currentText = script.contentText ?? '';

    if (!currentText.trim()) {
      throw new Error('剧本内容为空，无法改写');
    }

    const modelId =
      dto.modelId ??
      (await this.aiProviderService.getDefaultModelId(AiCapability.TEXT_TO_TEXT));

    const systemPrompt = '你是一位专业的编剧助手。用户会提供一段剧本和改写指令，请按照指令改写剧本，保持角色一致性和故事连贯性。直接输出改写后的完整剧本，不要加额外解释。';

    const stream = this.aiProviderService.streamText(modelId, {
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `以下是当前剧本：\n\n${currentText}\n\n改写指令：${dto.instruction}`,
        },
      ],
      temperature: dto.temperature ?? 0.7,
    });

    let fullContent = '';

    for await (const chunk of stream) {
      fullContent += chunk.delta;
      subscriber.next({
        data: JSON.stringify({ type: 'chunk', delta: chunk.delta }),
      } as MessageEvent);
    }

    subscriber.next({
      data: JSON.stringify({ type: 'done', result: { content: fullContent } }),
    } as MessageEvent);

    subscriber.complete();
  }

  /**
   * 剧本 AI 续写 — SSE 流式输出
   */
  aiContinueStream(
    episodeId: string,
    dto: AiContinueDto,
    userId: string,
  ): Observable<MessageEvent> {
    return new Observable<MessageEvent>((subscriber) => {
      this.doAiContinue(episodeId, dto, userId, subscriber).catch((err) => {
        subscriber.next({
          data: JSON.stringify({
            type: 'error',
            error: err.message ?? 'Unknown error',
          }),
        } as MessageEvent);
        subscriber.complete();
      });
    });
  }

  private async doAiContinue(
    episodeId: string,
    dto: AiContinueDto,
    _userId: string,
    subscriber: Subscriber<MessageEvent>,
  ) {
    const script = await this.getOrCreate(episodeId);
    const currentText = script.contentText ?? '';

    const modelId =
      dto.modelId ??
      (await this.aiProviderService.getDefaultModelId(AiCapability.TEXT_TO_TEXT));

    const systemPrompt = '你是一位专业的编剧助手。用户会提供一段剧本的已有内容，请在此基础上续写。保持风格和情节的连贯性。直接输出续写的内容（不要重复已有内容），不要加额外解释。';

    const userContent = dto.hint
      ? `已有剧本：\n\n${currentText}\n\n续写方向提示：${dto.hint}`
      : `已有剧本：\n\n${currentText}\n\n请续写。`;

    const stream = this.aiProviderService.streamText(modelId, {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
      temperature: dto.temperature ?? 0.8,
    });

    let fullContent = '';

    for await (const chunk of stream) {
      fullContent += chunk.delta;
      subscriber.next({
        data: JSON.stringify({ type: 'chunk', delta: chunk.delta }),
      } as MessageEvent);
    }

    subscriber.next({
      data: JSON.stringify({ type: 'done', result: { content: fullContent } }),
    } as MessageEvent);

    subscriber.complete();
  }

  // ==================== 辅助方法 ====================

  private buildStoryboardSystemPrompt(episode: any): string {
    const style = episode.visualStyle
      ? JSON.stringify(episode.visualStyle)
      : '默认风格';

    return `你是一位专业的动漫分镜师。根据剧本内容，生成分镜脚本（JSON 格式）。

要求：
- 输出语言：${episode.outputLanguage ?? 'zh-CN'}
- 画面比例：${episode.aspectRatio ?? '16:9'}
- 目标时长：${episode.targetDuration ?? 60} 秒
- 视觉风格：${style}

输出格式（JSON 数组）：
\`\`\`json
[
  {
    "sortOrder": 1,
    "sceneDescription": "场景描述（详细的画面内容描述，用于文生图）",
    "cameraMovement": "镜头运动（如 static / pan_left / zoom_in / tilt_up）",
    "dialogue": { "character": "角色名", "text": "台词内容" },
    "actionDescription": "动作描述（角色的动作和表情）",
    "duration": 3.0
  }
]
\`\`\`

注意：
1. 每个分镜 duration 在 2-5 秒之间
2. sceneDescription 要详细到可以直接作为文生图的 prompt
3. 总时长应接近目标时长
4. 保持画面连贯性，注意转场`;
  }
}
