import { API_URL, APP_VERSION } from './config.js?v=2.4.0';

export class ApiError extends Error {
  constructor(message, code, retryable = false) { super(message); this.code = code; this.retryable = retryable; }
}

// Tokens and personal records stay in memory. Only request IDs survive retries.
export class ApiClient {
  constructor(getToken, fetcher = fetch, pause = ms => new Promise(resolve => setTimeout(resolve, ms))) {
    this.getToken = getToken; this.fetcher = (...args) => fetcher(...args); this.pause = pause; this.pending = new Map();
  }
  async request(action, payload = {}, mutation = false) {
    const key = JSON.stringify({ action, payload });
    let requestId;
    if (mutation) {
      requestId = this.pending.get(key) || crypto.randomUUID();
      this.pending.set(key, requestId);
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 25000);
      try {
        const token = this.getToken();
        if (!token) throw new ApiError('LINE 登入已失效，請重新登入。', 'AUTH_REQUIRED');
        const body = { action, idToken: token, payload };
        if (requestId) body.requestId = requestId;
        const response = await this.fetcher(API_URL, {
          method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          credentials: 'omit', redirect: 'follow', body: JSON.stringify(body), signal: controller.signal
        });
        if (!response.ok) throw new ApiError('連線暫時中斷，請重試同一次操作。', 'NETWORK', response.status >= 500 || response.status === 429);
        let result;
        try { result = await response.json(); } catch { throw new ApiError('伺服器回應不完整，請重試同一次操作。', 'NETWORK', true); }
        if (!result.success) throw new ApiError(result.message || '暫時無法完成操作。', result.code || 'SERVER_ERROR', !!result.retryable);
        if (result.data && result.data.appVersion !== APP_VERSION) throw new ApiError('任務程式尚待正式更新，請稍後再試。', 'VERSION_MISMATCH');
        if (mutation && !result.data) throw new ApiError('任務程式尚待正式更新，請稍後再試。', 'VERSION_MISMATCH');
        this.pending.delete(key);
        return result;
      } catch (error) {
        const known = error instanceof ApiError;
        const retryable = known ? error.retryable : true;
        if (!retryable) { this.pending.delete(key); throw error; }
        if (attempt === 2) throw new ApiError('目前無法確認是否已儲存。請保留畫面並按原按鈕重試，系統會核對同一次操作。', 'NETWORK', true);
        await this.pause(700 * 2 ** attempt);
      } finally { clearTimeout(timeout); }
    }
  }
}
