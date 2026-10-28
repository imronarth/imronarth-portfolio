import { createSimulator } from './simulator';

// Set at build time, e.g. EXPO_PUBLIC_API_URL=https://auction-platform-api.onrender.com
export const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '') || null;

// a sleeping free-tier server can take a while to wake up
const TIMEOUT_MS = 12_000;

export type ApiCall = {
  method: 'GET' | 'POST';
  path: string;
  body?: unknown;
  token?: string;
  idempotencyKey?: string;
};

export type ApiResult = ApiCall & {
  status: number;
  ok: boolean;
  ms: number;
  data: any;
  source: 'live' | 'simulated';
};

let simulator: ReturnType<typeof createSimulator> | null = null;
// after one failed live call, stay simulated for the session instead of waiting on every click
let liveFailed = false;

export const usingLiveApi = () => !!API_URL && !liveFailed;

async function callLive({ method, path, body, token, idempotencyKey }: ApiCall) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(idempotencyKey && { 'Idempotency-Key': idempotencyKey }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return { status: response.status, data: await response.json() };
  } finally {
    clearTimeout(timer);
  }
}

export async function callApi(call: ApiCall): Promise<ApiResult> {
  const started = Date.now();

  if (usingLiveApi()) {
    try {
      const { status, data } = await callLive(call);
      return { ...call, status, ok: status < 400, ms: Date.now() - started, data, source: 'live' };
    } catch {
      liveFailed = true;
      // simulated tokens are not valid on the live API and vice versa
      call = { ...call, token: undefined };
    }
  }

  simulator ??= createSimulator();
  const { status, body } = simulator(call.method, call.path, { body: call.body, token: call.token, idempotencyKey: call.idempotencyKey });
  // a small, realistic delay so the UI behaves the same in both modes
  await new Promise((resolve) => setTimeout(resolve, 120 + Math.random() * 120));
  return { ...call, status, ok: status < 400, ms: Date.now() - started, data: body, source: 'simulated' };
}

export const newIdempotencyKey = () => `pg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
