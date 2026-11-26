import { performance } from 'node:perf_hooks';
import type { APIRequestContext, APIResponse } from '@playwright/test';
import { env } from '../utils/env.config';
import type { RequestLog } from '../utils/diagnostics';

export interface ApiResult {
  response: APIResponse;
  durationMs: number;
  body: unknown;
}

export class BaseClient {
  constructor(
    protected readonly request: APIRequestContext,
    private readonly logs: RequestLog[],
  ) {}

  protected async send(
    method: string,
    endpoint: string,
    data?: unknown,
    params?: Record<string, string>,
  ): Promise<ApiResult> {
    const start = performance.now();
    const url = new URL(endpoint, env.BASE_URL);
    for (const [key, value] of Object.entries(params ?? {})) url.searchParams.set(key, value);
    const log: RequestLog = {
      method,
      url: url.href,
      payload: data,
      durationMs: 0,
    };
    this.logs.push(log);
    try {
      const response = await this.request.fetch(url.href, {
        method,
        ...(data === undefined ? {} : { data }),
        timeout: env.REQUEST_TIMEOUT_MS,
        failOnStatusCode: false,
        maxRetries: 0,
        maxRedirects: 0,
      });
      const raw = await response.text();
      let body: unknown = raw;
      try {
        body = raw ? (JSON.parse(raw) as unknown) : undefined;
      } catch {
        /* Preserve non-JSON diagnostics. */
      }
      log.durationMs = performance.now() - start;
      log.status = response.status();
      log.response = body;
      return { response, durationMs: log.durationMs, body };
    } catch (error) {
      log.durationMs = performance.now() - start;
      log.error = error instanceof Error ? error.message : String(error);
      throw error;
    }
  }
}
