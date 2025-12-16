import { TasksPage } from './modules/tasks/ui/TasksPage'
import { env } from './shared/config/env'

export default function App() {
  return (
    <div className="app">
      <header className="appHeader">
        <div className="appHeaderInner">
          <div className="brand">
            <div className="brandMark" aria-hidden="true" />
            <div>
              <p className="brandTitle">Tasks</p>
              <p className="brandSub">Gerenciamento de tarefas</p>
            </div>
          </div>
          <span className="pill" title="Configuração atual da API">
            <span
              className="pillDot"
              style={{ background: env.apiBaseUrl ? 'var(--primary-2)' : 'var(--success)' }}
              aria-hidden="true"
            />
            {env.apiBaseUrl ? `API: ${env.apiBaseUrl}` : 'API: via proxy (dev)'}
          </span>
        </div>
      </header>

      <main className="container">
        <TasksPage />
      </main>
    </div>
  )
}
