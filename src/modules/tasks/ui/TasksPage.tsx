import { useMemo, useState } from "react";
import { formatError } from "../../../shared/api/errors";
import { formatDateTime } from "../../../shared/utils/date";
import { createTask, deleteTask, updateTask } from "../api/tasksApi";
import type {
  CreateTaskInput,
  Task,
  TaskFilters,
  TaskPriority,
  TaskStatus,
  UpdateTaskInput,
} from "../domain/task";
import { TASK_PRIORITY_LABEL, TASK_STATUS_LABEL } from "../domain/task";
import { useTasks } from "../hooks/useTasks";
import { TaskDialog } from "./TaskDialog";

type OrderBy = "createdAt" | "updatedAt" | "name" | "priority";

function statusDot(status: TaskStatus): string {
  if (status === "DONE") return "var(--success)";
  if (status === "IN_PROGRESS") return "var(--primary-2)";
  return "var(--warn)";
}

function priorityDot(priority: TaskPriority): string {
  if (priority === "HIGH") return "var(--danger)";
  if (priority === "MEDIUM") return "var(--warn)";
  return "var(--success)";
}

export function TasksPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TaskStatus | "">("");
  const [priority, setPriority] = useState<TaskPriority | "">("");
  const [orderBy, setOrderBy] = useState<OrderBy>("createdAt");
  const [order, setOrder] = useState<"ASC" | "DESC">("DESC");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [dialog, setDialog] = useState<
    { mode: "create" } | { mode: "edit"; task: Task } | null
  >(null);
  const [banner, setBanner] = useState<{
    kind: "error" | "info";
    text: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const filters = useMemo((): TaskFilters => {
    const f: TaskFilters = {};
    if (status) f.status = status;
    if (priority) f.priority = priority;
    if (search.trim()) f.search = search.trim();
    return f;
  }, [priority, search, status]);

  const { tasks, isLoading, error, refetch } = useTasks({
    filters,
    page,
    limit,
    order,
    orderBy,
  });

  async function onCreate(input: CreateTaskInput) {
    setIsSaving(true);
    setBanner(null);
    try {
      await createTask(input);
      setDialog(null);
      await refetch();
    } catch (e) {
      setBanner({ kind: "error", text: formatError(e) });
    } finally {
      setIsSaving(false);
    }
  }

  async function onEdit(task: Task, input: UpdateTaskInput) {
    setIsSaving(true);
    setBanner(null);
    try {
      await updateTask(task.id, input);
      setDialog(null);
      await refetch();
    } catch (e) {
      setBanner({ kind: "error", text: formatError(e) });
    } finally {
      setIsSaving(false);
    }
  }

  async function onDelete(task: Task) {
    setBanner(null);
    const ok = window.confirm(`Remover "${task.name}"? (soft delete)`);
    if (!ok) return;

    setIsSaving(true);
    try {
      await deleteTask(task.id);
      await refetch();
    } catch (e) {
      setBanner({ kind: "error", text: formatError(e) });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <div className="card">
        <div className="cardHeader">
          <div className="row">
            <div style={{ display: "grid", gap: 4 }}>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 750,
                  letterSpacing: "-0.02em",
                }}
              >
                Minhas tasks
              </div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>
                Listagem via GraphQL. Criar/atualizar/remover via REST.
              </div>
            </div>
            <span className="spacer" />
            <button
              className="btn btnPrimary"
              type="button"
              onClick={() => setDialog({ mode: "create" })}
            >
              + Nova task
            </button>
          </div>
        </div>

        <div className="cardBody">
          {banner ? (
            <div
              className={`banner ${
                banner.kind === "error" ? "bannerError" : ""
              }`}
              style={{ marginBottom: 12 }}
            >
              {banner.text}
            </div>
          ) : null}

          {error ? (
            <div className="banner bannerError" style={{ marginBottom: 12 }}>
              <div style={{ whiteSpace: "pre-wrap" }}>{error}</div>
              <div className="row" style={{ marginTop: 10 }}>
                <button
                  className="btn"
                  type="button"
                  onClick={() => void refetch()}
                  disabled={isLoading}
                >
                  Tentar novamente
                </button>
              </div>
            </div>
          ) : null}

          <div className="row" style={{ marginBottom: 12 }}>
            <div className="field" style={{ minWidth: 240, flex: 1 }}>
              <label className="label" htmlFor="search">
                Buscar
              </label>
              <input
                id="search"
                className="input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Substring em name (case-insensitive)"
              />
            </div>

            <div className="field" style={{ minWidth: 190 }}>
              <label className="label" htmlFor="filter-status">
                Status
              </label>
              <select
                id="filter-status"
                className="select"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as TaskStatus | "");
                  setPage(1);
                }}
              >
                <option value="">Todos</option>
                {Object.entries(TASK_STATUS_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field" style={{ minWidth: 190 }}>
              <label className="label" htmlFor="filter-priority">
                Prioridade
              </label>
              <select
                id="filter-priority"
                className="select"
                value={priority}
                onChange={(e) => {
                  setPriority(e.target.value as TaskPriority | "");
                  setPage(1);
                }}
              >
                <option value="">Todas</option>
                {Object.entries(TASK_PRIORITY_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="row" style={{ marginBottom: 12 }}>
            <div className="field" style={{ minWidth: 180 }}>
              <label className="label" htmlFor="order-by">
                Ordenar por
              </label>
              <select
                id="order-by"
                className="select"
                value={orderBy}
                onChange={(e) => {
                  setOrderBy(e.target.value as OrderBy);
                  setPage(1);
                }}
              >
                <option value="createdAt">createdAt</option>
                <option value="updatedAt">updatedAt</option>
                <option value="name">name</option>
                <option value="priority">priority</option>
              </select>
            </div>

            <div className="field" style={{ minWidth: 150 }}>
              <label className="label" htmlFor="order">
                Direção
              </label>
              <select
                id="order"
                className="select"
                value={order}
                onChange={(e) => {
                  setOrder(e.target.value as "ASC" | "DESC");
                  setPage(1);
                }}
              >
                <option value="DESC">DESC</option>
                <option value="ASC">ASC</option>
              </select>
            </div>

            <span className="spacer" />

            <div className="field" style={{ minWidth: 120 }}>
              <label className="label" htmlFor="limit">
                Limite
              </label>
              <select
                id="limit"
                className="select"
                value={String(limit)}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
              >
                {[5, 10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="field" style={{ minWidth: 120 }}>
              <label className="label" htmlFor="page">
                Página
              </label>
              <input
                id="page"
                className="input"
                value={String(page)}
                onChange={(e) => {
                  const v = Math.max(
                    1,
                    Number.parseFloat(e.target.value || "1")
                  );
                  setPage(Number.isFinite(v) ? v : 1);
                }}
                inputMode="decimal"
              />
            </div>

            <button
              className="btn"
              type="button"
              onClick={() => void refetch()}
              disabled={isLoading}
            >
              {isLoading ? "Atualizando…" : "Atualizar"}
            </button>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: "42%" }}>Task</th>
                  <th>Status</th>
                  <th>Prioridade</th>
                  <th>Atualizada</th>
                  <th style={{ width: 190 }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      style={{ padding: 16, color: "var(--muted)" }}
                    >
                      {isLoading
                        ? "Carregando…"
                        : "Nenhuma task encontrada com esses filtros."}
                    </td>
                  </tr>
                ) : (
                  tasks.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <div className="taskName">{t.name}</div>
                        {t.description ? (
                          <div className="taskDesc">{t.description}</div>
                        ) : null}
                        <div
                          style={{
                            marginTop: 8,
                            color: "var(--muted)",
                            fontSize: 12,
                          }}
                        >
                          id:{" "}
                          <code style={{ color: "var(--muted)" }}>{t.id}</code>
                        </div>
                      </td>
                      <td>
                        <span className="pill">
                          <span
                            className="pillDot"
                            style={{ background: statusDot(t.status) }}
                            aria-hidden="true"
                          />
                          {TASK_STATUS_LABEL[t.status]}
                        </span>
                      </td>
                      <td>
                        <span className="pill">
                          <span
                            className="pillDot"
                            style={{ background: priorityDot(t.priority) }}
                            aria-hidden="true"
                          />
                          {TASK_PRIORITY_LABEL[t.priority]}
                        </span>
                      </td>
                      <td style={{ color: "var(--muted)", fontSize: 13 }}>
                        {formatDateTime(t.updatedAt)}
                      </td>
                      <td>
                        <div
                          className="row"
                          style={{ justifyContent: "flex-end" }}
                        >
                          <button
                            className="btn"
                            type="button"
                            onClick={() => setDialog({ mode: "edit", task: t })}
                          >
                            Editar
                          </button>
                          <button
                            className="btn btnDanger"
                            type="button"
                            onClick={() => void onDelete(t)}
                            disabled={isSaving}
                          >
                            Remover
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {dialog?.mode === "create" ? (
        <TaskDialog
          key="create"
          mode="create"
          isSaving={isSaving}
          onCancel={() => setDialog(null)}
          onSubmit={(input) => void onCreate(input as CreateTaskInput)}
        />
      ) : null}

      {dialog?.mode === "edit" ? (
        <TaskDialog
          key={dialog.task.id}
          mode="edit"
          task={dialog.task}
          isSaving={isSaving}
          onCancel={() => setDialog(null)}
          onSubmit={(input) =>
            void onEdit(dialog.task, input as UpdateTaskInput)
          }
        />
      ) : null}
    </>
  );
}
