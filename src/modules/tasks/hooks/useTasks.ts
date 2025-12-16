import { useCallback, useEffect, useMemo, useState } from 'react'
import { formatError } from '../../../shared/api/errors'
import type { Task, TaskFilters } from '../domain/task'
import { listTasks } from '../api/tasksApi'

export type TasksQueryParams = {
  filters?: TaskFilters
  page?: number
  limit?: number
  order?: 'ASC' | 'DESC'
  orderBy?: string
}

export function useTasks(params: TasksQueryParams) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const stableParams = useMemo(
    () => ({
      filters: params.filters,
      page: params.page,
      limit: params.limit,
      order: params.order,
      orderBy: params.orderBy,
    }),
    [params.filters, params.limit, params.order, params.orderBy, params.page],
  )

  const refetch = useCallback(
    async (signal?: AbortSignal) => {
      setIsLoading(true)
      setError(null)
      try {
        const data = await listTasks({ ...stableParams, signal })
        setTasks(data)
      } catch (e) {
        setError(formatError(e))
      } finally {
        setIsLoading(false)
      }
    },
    [stableParams],
  )

  useEffect(() => {
    const ac = new AbortController()
    void refetch(ac.signal)
    return () => ac.abort()
  }, [refetch])

  return { tasks, isLoading, error, refetch }
}


