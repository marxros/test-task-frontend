import { env } from '../config/env'
import { ApiError } from './errors'
import { httpJson } from './http'

type GraphQLError = { message: string }
type GraphQLResponse<TData> = { data?: TData; errors?: GraphQLError[] }

export async function graphqlRequest<TData, TVars extends Record<string, unknown> | undefined>(
  query: string,
  variables?: TVars,
  signal?: AbortSignal,
): Promise<TData> {
  const res = await httpJson<GraphQLResponse<TData>>(env.graphqlUrl, {
    method: 'POST',
    body: { query, variables: (variables ?? null) as unknown as Record<string, unknown> },
    signal,
  })

  if (res.errors && res.errors.length > 0) {
    throw new ApiError(res.errors.map((e) => e.message).join('\n'), { details: res.errors })
  }

  if (!res.data) {
    throw new ApiError('Resposta GraphQL inválida (sem data).', { details: res })
  }

  return res.data
}


