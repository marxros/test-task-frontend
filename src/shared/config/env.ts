type ImportMetaEnvLike = {
  VITE_API_BASE_URL?: string;
};

const raw = (import.meta as unknown as { env: ImportMetaEnvLike }).env;

const apiBaseUrl = (raw.VITE_API_BASE_URL ?? "").trim().replace(/\/$/, "");
const graphqlUrl = apiBaseUrl ? `${apiBaseUrl}/graphql` : "/graphql";

function withBase(path: string): string {
  if (!apiBaseUrl) return path;
  if (!path.startsWith("/")) return `${apiBaseUrl}/${path}`;
  return `${apiBaseUrl}${path}`;
}

export const env = {
  apiBaseUrl,
  graphqlUrl,
  restUrl: withBase,
} as const;
