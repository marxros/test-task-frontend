export type TaskStatus = "PENDING" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export type Task = {
  id: string;
  name: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type TaskFilters = {
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
};

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  PENDING: "Pendente",
  IN_PROGRESS: "Em progresso",
  DONE: "Concluída",
};

export const TASK_PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
};

export type CreateTaskInput = {
  name: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
};

export type UpdateTaskInput = Partial<CreateTaskInput>;
