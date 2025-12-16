import { graphqlRequest } from "../../../shared/api/graphql";
import { httpJson } from "../../../shared/api/http";
import { env } from "../../../shared/config/env";
import type {
  CreateTaskInput,
  Task,
  TaskFilters,
  UpdateTaskInput,
} from "../domain/task";

type TasksQueryResponse = {
  tasks: Array<
    Pick<
      Task,
      | "id"
      | "name"
      | "description"
      | "status"
      | "priority"
      | "createdAt"
      | "updatedAt"
    >
  >;
};

const TASKS_QUERY = `
  query Tasks($filters: TaskFiltersInput, $page: Float, $limit: Float, $order: String, $orderBy: String) {
    tasks(filters: $filters, page: $page, limit: $limit, order: $order, orderBy: $orderBy) {
      id
      name
      description
      status
      priority
      createdAt
      updatedAt
    }
  }
`;

export async function listTasks(params: {
  filters?: TaskFilters;
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: string;
  signal?: AbortSignal;
}): Promise<Task[]> {
  const data = await graphqlRequest<
    TasksQueryResponse,
    Record<string, unknown>
  >(
    TASKS_QUERY,
    {
      filters: params.filters ?? null,
      page: params.page ?? null,
      limit: params.limit ?? null,
      order: params.order ?? null,
      orderBy: params.orderBy ?? null,
    },
    params.signal
  );

  return data.tasks as unknown as Task[];
}

type TaskMutationResponse = {
  message: string;
  task: Task;
};

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const res = await httpJson<TaskMutationResponse>(env.restUrl("/tasks"), {
    method: "POST",
    body: input,
  });
  return res.task;
}

export async function updateTask(
  id: string,
  input: UpdateTaskInput
): Promise<Task> {
  const res = await httpJson<TaskMutationResponse>(
    env.restUrl(`/tasks/${id}`),
    { method: "PUT", body: input }
  );
  return res.task;
}

export async function deleteTask(id: string): Promise<void> {
  await httpJson<unknown>(env.restUrl(`/tasks/${id}`), { method: "DELETE" });
}
