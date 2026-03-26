# AI Adapters

## 添加新 Adapter

1. 创建文件：`adapters/<provider>.adapter.ts`
2. 加上 `@AiAdapter({ provider: '<name>', capabilities: [...] })` 和 `@Injectable()`
3. 实现 `IAiAdapter` 基础接口（healthCheck）
4. 按需实现能力接口（ITextToTextAdapter / ITextToImageAdapter / IImageToVideoAdapter / ITextToSpeechAdapter）
5. 在 `ai-provider.module.ts` 的 `providers` 数组中添加导入
6. 管理后台 → 添加模型 → 选择新 Provider

## 已有 Adapter

| Provider | 能力 | 说明 |
|----------|------|------|
| `openai` | text2text, tts | OpenAI Chat Completions + Audio Speech |
| `claude` | text2text | Anthropic Messages API |
| `kling` | text2image, image2video | 可灵 Seedream + Seedance（异步 + JWT 认证）|
