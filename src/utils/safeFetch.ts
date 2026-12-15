export class ApiUnavailableError extends Error {
  status: number;
  rawText: string;

  constructor(message: string, status = 0, rawText = '') {
    super(message);
    this.name = 'ApiUnavailableError';
    this.status = status;
    this.rawText = rawText;
  }
}

export function isApiUnavailableError(err: unknown): boolean {
  if (err instanceof ApiUnavailableError) return true;
  if (err instanceof TypeError) return true;
  return false;
}

export interface ParseJsonOptions {
  /** If true, even HTTP 200 with empty body throws ApiUnavailableError instead of returning {}. */
  requireNonEmpty?: boolean;
  /** If true, parsed JSON must be a non-null plain object (not primitive/null). */
  requireObject?: boolean;
}

function isHtmlLikePayload(trimmed: string, contentType: string): boolean {
  if (/^(?:<!doctype\s+html|<html|<head|<body|<script|<meta|<title)/i.test(trimmed)) {
    return true;
  }
  if (contentType.includes('text/html') && trimmed.startsWith('<')) {
    return true;
  }
  return false;
}

/**
 * Safely validates and parses a fetch Response as JSON BEFORE calling JSON.parse,
 * preventing SyntaxError crashes when the host returns an empty body, plain text,
 * or an HTML 404/502/504 error page.
 */
export async function parseJsonResponse<T = Record<string, unknown>>(
  res: Response,
  options: ParseJsonOptions = {}
): Promise<T> {
  const { requireNonEmpty = false, requireObject = false } = options;
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const rawText = await res.text();
  const trimmed = rawText.trim();

  // 1. Pre-parse check: empty response body
  if (!trimmed) {
    if (!res.ok || requireNonEmpty) {
      throw new ApiUnavailableError(
        res.ok
          ? 'Máy chủ API trả về chuỗi rỗng thay vì dữ liệu JSON.'
          : `Máy chủ API phản hồi trống (HTTP ${res.status}).`,
        res.status,
        rawText
      );
    }
    return {} as T;
  }

  // 2. Pre-parse check: HTML error page or static SPA fallback
  const startsLikeJson = trimmed.startsWith('{') || trimmed.startsWith('[');
  if (isHtmlLikePayload(trimmed, contentType) || (contentType.includes('text/html') && !startsLikeJson)) {
    if (res.status === 502 || res.status === 503 || res.status === 504) {
      throw new ApiUnavailableError(
        `Máy chủ chấm điểm AI phản hồi quá thời gian chờ hoặc đang bận (HTTP ${res.status}). Vui lòng bấm nộp lại để hệ thống xử lý lại.`,
        res.status,
        rawText.slice(0, 200)
      );
    }
    if (res.ok) {
      throw new ApiUnavailableError(
        'Liên kết hiện tại đang chạy chế độ tĩnh hoặc trả về trang HTML thay vì dữ liệu API JSON. Vui lòng mở lại liên kết ứng dụng có máy chủ API đang hoạt động.',
        res.status,
        rawText.slice(0, 200)
      );
    }
    throw new ApiUnavailableError(
      `Máy chủ API đang trả về trang lỗi HTML (HTTP ${res.status}) thay vì dữ liệu JSON.`,
      res.status,
      rawText.slice(0, 200)
    );
  }

  // 3. Pre-parse check: non-JSON plain text
  if (!startsLikeJson) {
    const preview = trimmed.replace(/\s+/g, ' ').slice(0, 120);
    if (res.status === 404) {
      throw new ApiUnavailableError(
        'Không tìm thấy máy chủ API chấm điểm AI (/api/* trả về HTTP 404). Liên kết hiện tại đang chạy chế độ tĩnh (không có máy chủ Backend Node.js) — hãy mở lại bằng liên kết Development App đang chạy máy chủ API.',
        res.status,
        rawText.slice(0, 200)
      );
    }
    throw new ApiUnavailableError(
      res.ok
        ? `Máy chủ API trả về định dạng văn bản không phải JSON${preview ? `: ${preview}` : '.'}`
        : `Máy chủ API trả về lỗi không phải JSON (HTTP ${res.status}${preview ? `: ${preview}` : ''}).`,
      res.status,
      rawText.slice(0, 200)
    );
  }

  // 4. Parse JSON safely after structural validation
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new ApiUnavailableError(
      'Máy chủ API chưa sẵn sàng hoặc trả về dữ liệu JSON bị cắt ngang / sai cú pháp.',
      res.status,
      rawText.slice(0, 200)
    );
  }

  if (requireObject && (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed))) {
    throw new ApiUnavailableError(
      'Dữ liệu JSON từ máy chủ API không đúng cấu trúc đối tượng kỳ vọng.',
      res.status,
      rawText.slice(0, 200)
    );
  }

  return parsed as T;
}

async function runSyncFallbackPost<T>(
  endpoint: string,
  payload: unknown,
  fallbackErrorMsg: string
): Promise<T> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<T & { error?: string }>(res, {
    requireNonEmpty: true,
    requireObject: true,
  });
  if (!res.ok) {
    throw new Error(data.error || fallbackErrorMsg);
  }
  return data;
}

export async function runAiJob<T>(
  endpoint: string,
  payload: unknown,
  fallbackErrorMsg = 'Không thể xử lý yêu cầu AI lúc này.'
): Promise<T> {
  const separator = endpoint.includes('?') ? '&' : '?';

  let startData: (T & { jobId?: string; error?: string }) | null = null;
  let startStatus = 0;

  try {
    const res = await fetch(`${endpoint}${separator}async=1`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Async-Job': '1',
      },
      body: JSON.stringify(payload),
    });
    startStatus = res.status;
    startData = await parseJsonResponse<T & { jobId?: string; error?: string }>(res, {
      requireNonEmpty: true,
      requireObject: true,
    });
    if (!res.ok) {
      throw new Error(startData.error || fallbackErrorMsg);
    }
  } catch (err) {
    // If async job start hit empty response / gateway hiccup (and NOT static 200 HTML or 404 no-backend),
    // attempt one clean fallback directly to the synchronous endpoint.
    const isNoBackendHost =
      err instanceof ApiUnavailableError &&
      (err.status === 404 || (err.status === 200 && /HTML/i.test(err.message)));
    if (isApiUnavailableError(err) && !isNoBackendHost && startStatus !== 400 && startStatus !== 401) {
      return runSyncFallbackPost<T>(endpoint, payload, fallbackErrorMsg);
    }
    throw err;
  }

  if (!startData.jobId) {
    return startData as T;
  }

  const jobUrl = `/api/ai/jobs/${encodeURIComponent(startData.jobId)}`;
  const maxAttempts = 120;
  let consecutiveTransientFailures = 0;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, attempt === 0 ? 1200 : 1800));
    try {
      const pollRes = await fetch(jobUrl);
      // If server restarted mid-job and lost in-memory jobId (404), seamlessly fall back once to sync POST
      if (pollRes.status === 404) {
        return runSyncFallbackPost<T>(endpoint, payload, fallbackErrorMsg);
      }

      const pollData = await parseJsonResponse<{
        status?: 'pending' | 'done' | 'error';
        result?: T;
        error?: string;
      }>(pollRes, {
        requireNonEmpty: true,
        requireObject: true,
      });

      consecutiveTransientFailures = 0;

      if (!pollRes.ok) {
        throw new Error(pollData.error || fallbackErrorMsg);
      }
      if (pollData.status === 'done') {
        if (pollData.result && typeof pollData.result === 'object') {
          return pollData.result;
        }
        throw new ApiUnavailableError(
          'Máy chủ AI báo hoàn tất nhưng kết quả trả về bị trống.',
          pollRes.status
        );
      }
      if (pollData.status === 'error') {
        throw new Error(pollData.error || fallbackErrorMsg);
      }
    } catch (pollErr) {
      if (isApiUnavailableError(pollErr) && consecutiveTransientFailures < 3) {
        consecutiveTransientFailures += 1;
        continue;
      }
      throw pollErr;
    }
  }

  throw new Error('Quá thời gian chờ phản hồi từ máy chủ AI. Vui lòng thử nộp lại.');
}
