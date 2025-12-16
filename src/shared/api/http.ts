import { ApiError, extractErrorMessage } from "./errors";

async function safeReadJson(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return undefined;
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

export async function httpJson<TResponse>(
  input: string,
  init?: Omit<RequestInit, "body"> & { body?: unknown }
): Promise<TResponse> {
  const isDev =
    (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV === true;
  if (isDev) {
    console.debug("[http]", init?.method ?? "GET", input, init?.body ?? null);
  }

  const response = await fetch(input, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : undefined),
      ...(init?.headers ?? {}),
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
  });

  if (!response.ok) {
    const body = await safeReadJson(response);
    if (isDev) {
      console.debug("[http:error]", response.status, input, body ?? null);
    }
    throw new ApiError(extractErrorMessage(body) || response.statusText, {
      status: response.status,
      details: body,
    });
  }

  // Alguns endpoints podem retornar vazio (ex.: DELETE)
  if (response.status === 204) return undefined as TResponse;

  const body = await safeReadJson(response);
  return body as TResponse;
}
