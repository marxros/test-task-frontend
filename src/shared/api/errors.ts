export class ApiError extends Error {
  public readonly status?: number;
  public readonly details?: unknown;

  constructor(message: string, opts?: { status?: number; details?: unknown }) {
    super(message);
    this.name = "ApiError";
    this.status = opts?.status;
    this.details = opts?.details;
  }
}

export function isApiError(input: unknown): input is ApiError {
  return input instanceof ApiError;
}

export function extractErrorMessage(input: unknown): string {
  if (!input) return "Erro inesperado.";
  if (typeof input === "string") return input;
  if (input instanceof Error) return input.message;

  if (typeof input === "object") {
    const obj = input as Record<string, unknown>;
    const message = obj.message;

    if (typeof message === "string") return message;
    if (Array.isArray(message)) {
      const parts = message.filter((x): x is string => typeof x === "string");
      if (parts.length > 0) return parts.join("\n");
    }

    const nestedMessage = obj.message as unknown;
    if (nestedMessage && typeof nestedMessage === "object") {
      const nested = nestedMessage as Record<string, unknown>;
      if (typeof nested.message === "string") return nested.message;
    }
  }

  return "Erro inesperado.";
}

export function formatError(input: unknown): string {
  if (isApiError(input)) {
    const msg = extractErrorMessage(input.details) || input.message;
    return input.status ? `HTTP ${input.status}: ${msg}` : msg;
  }
  return extractErrorMessage(input);
}
