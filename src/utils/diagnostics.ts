import { env } from './env.config';

export interface RequestLog {
  method: string;
  url: string;
  payload: unknown;
  durationMs: number;
  status?: number;
  response?: unknown;
  error?: string;
}

export function redact(value: unknown): unknown {
  if (typeof value === 'string') {
    const safe = value.replace(/([?&](?:password|token|api_key)=)[^&\s]*/gi, '$1[REDACTED]');
    return [env.API_KEY, env.AUTH_PASSWORD]
      .filter(Boolean)
      .reduce((text, secret) => text.replaceAll(secret, '[REDACTED]'), safe);
  }
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        /password|token|authorization|api.?key|secret/i.test(key) ? '[REDACTED]' : redact(item),
      ]),
    );
  }
  return value;
}
