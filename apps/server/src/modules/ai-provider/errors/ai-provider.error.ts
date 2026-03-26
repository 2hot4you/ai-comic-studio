export type AiErrorCode =
  | 'ADAPTER_NOT_FOUND'
  | 'CAPABILITY_NOT_SUPPORTED'
  | 'MODEL_NOT_FOUND'
  | 'MODEL_DISABLED'
  | 'NO_DEFAULT_MODEL'
  | 'POLL_NOT_SUPPORTED'
  | 'AUTH_FAILED'
  | 'RATE_LIMIT'
  | 'INVALID_REQUEST'
  | 'CONTENT_FILTERED'
  | 'PROVIDER_ERROR'
  | 'TIMEOUT'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export class AiProviderError extends Error {
  constructor(
    message: string,
    public readonly code: AiErrorCode,
    public readonly provider?: string,
    public readonly httpStatus?: number,
    public readonly retryable: boolean = false,
  ) {
    super(message);
    this.name = 'AiProviderError';
  }

  /**
   * 从 HTTP 响应状态码构造错误
   */
  static fromHttpStatus(
    status: number,
    body: string,
    provider: string,
  ): AiProviderError {
    let code: AiErrorCode;
    let retryable = false;

    switch (true) {
      case status === 401:
        code = 'AUTH_FAILED';
        break;
      case status === 429:
        code = 'RATE_LIMIT';
        retryable = true;
        break;
      case status === 400:
        code = 'INVALID_REQUEST';
        break;
      case status >= 500:
        code = 'PROVIDER_ERROR';
        retryable = true;
        break;
      default:
        code = 'UNKNOWN_ERROR';
    }

    return new AiProviderError(
      `[${provider}] HTTP ${status}: ${body.slice(0, 500)}`,
      code,
      provider,
      status,
      retryable,
    );
  }
}
