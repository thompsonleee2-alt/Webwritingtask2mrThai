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

/**
 * Safely parses a fetch Response as JSON without throwing opaque SyntaxError
 * ("Unexpected token 'T', \"The page c\"... is not valid JSON") when the host
 * returns plain text or an HTML 404/502 error page.
 */
export async function parseJsonResponse<T = Record<string, unknown>>(res: Response): Promise<T> {
  const rawText = await res.text();
  const trimmed = rawText.trim();

  if (!trimmed) {
    if (!res.ok) {
      throw new ApiUnavailableError(
        `Máy chủ API phản hồi trống (HTTP ${res.status}).`,
        res.status,
        rawText
      );
    }
    return {} as T;
  }

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new ApiUnavailableError(
      'Máy chủ API chưa sẵn sàng hoặc đang trả về trang không phải JSON.',
      res.status,
      rawText.slice(0, 200)
    );
  }
}
