import { AiErrorCode, AiProviderError } from '../errors/ai-provider.error';

export const AI_RETRY_CONFIG = {
  retryableCodes: new Set<AiErrorCode>([
    'RATE_LIMIT',
    'PROVIDER_ERROR',
    'TIMEOUT',
    'NETWORK_ERROR',
  ]),

  nonRetryableCodes: new Set<AiErrorCode>([
    'AUTH_FAILED',
    'INVALID_REQUEST',
    'CONTENT_FILTERED',
    'ADAPTER_NOT_FOUND',
    'CAPABILITY_NOT_SUPPORTED',
    'MODEL_NOT_FOUND',
    'MODEL_DISABLED',
  ]),

  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential' as const,
      delay: 5_000,
    },
  },
};

export function shouldRetry(error: unknown): boolean {
  if (error instanceof AiProviderError) {
    return error.retryable;
  }
  return true;
}

/** 轮询相关常量 */
export const POLL_CONFIG = {
  maxAttempts: 120,
  intervalMs: 5_000,
};
