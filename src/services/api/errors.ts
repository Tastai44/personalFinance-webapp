/** The RFC 7807 ProblemDetails the API returns for every error. */
export type Problem = {
  type?: string | null;
  title?: string | null;
  status?: number | string | null;
  detail?: string | null;
  traceId?: string;
  /** Validation errors by field name (camelCase, as in the request). */
  errors?: Record<string, string[]>;
};

export class ApiError extends Error {
  readonly status: number;
  readonly problem: Problem;

  constructor(status: number, problem: Problem) {
    super(problem.detail || problem.title || `The request failed (${status}).`);
    this.name = 'ApiError';
    this.status = status;
    this.problem = problem;
  }

  /** First message per field, for showing next to form inputs. */
  get fieldErrors(): Record<string, string> {
    return Object.fromEntries(
      Object.entries(this.problem.errors ?? {}).flatMap(([field, messages]) =>
        messages[0] ? [[field, messages[0]]] : [],
      ),
    );
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    let problem: Problem = {};
    try {
      problem = (await response.clone().json()) as Problem;
    } catch {
      // Not JSON (for example an HTML error page from a proxy): keep the status only.
    }
    return new ApiError(response.status, problem);
  }
}

/** A message fit to show a user, whatever was thrown. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return 'Too many attempts. Please wait a minute and try again.';
    return error.message;
  }
  if (error instanceof TypeError) return 'Cannot reach the server. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}

type FetchResult<T> = { data?: T; error?: unknown; response: Response };

/** Returns the data of an openapi-fetch result, or throws an ApiError. */
export function unwrap<T>({ data, error, response }: FetchResult<T>): T {
  if (error !== undefined || !response.ok) {
    throw new ApiError(response.status, (error ?? {}) as Problem);
  }
  return data as T;
}
