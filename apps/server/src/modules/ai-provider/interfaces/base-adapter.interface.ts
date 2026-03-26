export interface AdapterConfig {
  endpoint: string;
  apiKey: string;
  modelId: string;
  defaultParams?: Record<string, any>;
}

export interface IAiAdapter {
  readonly providerKey: string;

  healthCheck(config: AdapterConfig): Promise<{
    ok: boolean;
    latencyMs: number;
    error?: string;
  }>;
}
