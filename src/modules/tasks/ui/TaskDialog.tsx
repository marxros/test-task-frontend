import { useEffect, useMemo, useRef, useState } from "react";
import type {
  CreateTaskInput,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskInput,
} from "../domain/task";
import { TASK_PRIORITY_LABEL, TASK_STATUS_LABEL } from "../domain/task";

type Props = {
  mode: "create" | "edit";
  task?: Task;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: CreateTaskInput | UpdateTaskInput) => void;
};

const DEFAULT_STATUS: TaskStatus = "PENDING";
const DEFAULT_PRIORITY: TaskPriority = "MEDIUM";

export function TaskDialog({
  mode,
  task,
  isSaving,
  onCancel,
  onSubmit,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const initial = useMemo(() => {
    if (mode === "edit" && task) {
      return {
        name: task.name,
        description: task.description ?? "",
        status: task.status,
        priority: task.priority,
      };
    }
    return {
      name: "",
      description: "",
      status: DEFAULT_STATUS,
      priority: DEFAULT_PRIORITY,
    };
  }, [mode, task]);

  const [name, setName] = useState(() => initial.name);
  const [description, setDescription] = useState(() => initial.description);
  const [status, setStatus] = useState<TaskStatus>(() => initial.status);
  const [priority, setPriority] = useState<TaskPriority>(
    () => initial.priority
  );
  const [touched, setTouched] = useState(() => false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (!dlg.open) dlg.showModal();
  }, []);

  const nameError =
    touched && name.trim().length === 0 ? "O nome é obrigatório." : null;

  function close() {
    const dlg = dialogRef.current;
    if (dlg?.open) dlg.close();
    onCancel();
  }

  function submit() {
    setTouched(true);
    if (name.trim().length === 0) return;

    if (mode === "create") {
      const input: CreateTaskInput = {
        name: name.trim(),
        description: description.trim() ? description.trim() : undefined,
        status,
        priority,
      };
      onSubmit(input);
      return;
    }

    const input: UpdateTaskInput = {
      name: name.trim(),
      description: description.trim(),
      status,
      priority,
    };
    onSubmit(input);
  }

  return (
    <dialog ref={dialogRef} onCancel={close}>
      <div className="dialogHeader">
        <div className="row">
          <div style={{ display: "grid", gap: 4 }}>
            <div style={{ fontWeight: 700, letterSpacing: "-0.01em" }}>
              {mode === "create" ? "Nova task" : "Editar task"}
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              {mode === "create"
                ? "Crie uma task com status e prioridade."
                : "Atualize os campos e salve."}
            </div>
          </div>
          <span className="spacer" />
          <button
            className="btn btnGhost"
            type="button"
            onClick={close}
            disabled={isSaving}
          >
            Fechar
          </button>
        </div>
      </div>

      <div className="dialogBody">
        <div className="grid2">
          <div className="field">
            <label className="label" htmlFor="task-name">
              Nome
            </label>
            <input
              id="task-name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="Ex.: Ajustar layout da listagem"
              autoFocus
              disabled={isSaving}
            />
            {nameError ? (
              <div style={{ color: "var(--warn)", fontSize: 12 }}>
                {nameError}
              </div>
            ) : null}
          </div>

          <div className="field">
            <label className="label" htmlFor="task-status">
              Status
            </label>
            <select
              id="task-status"
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              disabled={isSaving}
            >
              {Object.entries(TASK_STATUS_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid2" style={{ marginTop: 12 }}>
          <div className="field">
            <label className="label" htmlFor="task-priority">
              Prioridade
            </label>
            <select
              id="task-priority"
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              disabled={isSaving}
            >
              {Object.entries(TASK_PRIORITY_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="task-desc">
              Descrição (opcional)
            </label>
            <textarea
              id="task-desc"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contexto, critérios, observações…"
              disabled={isSaving}
            />
          </div>
        </div>
      </div>

      <div className="dialogFooter">
        <button
          className="btn"
          type="button"
          onClick={close}
          disabled={isSaving}
        >
          Cancelar
        </button>
        <button
          className="btn btnPrimary"
          type="button"
          onClick={submit}
          disabled={isSaving}
        >
          {isSaving ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </dialog>
  );
}
