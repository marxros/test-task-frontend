# API — Guia de Integração (Frontend)

Este documento descreve **como integrar o frontend** com esta API (NestJS + TypeORM + SQLite), cobrindo **REST** (mutations) e **GraphQL** (listagem).

## Como rodar localmente

- Instale dependências:

```bash
npm install
```

- Crie um arquivo `.env` na raiz do projeto:

```bash
APP_PORT=3000
APP_SECRET=dev-secret
```

- Suba a API:

```bash
npm run start
```

Quando estiver rodando, você verá algo como: `Listening at http://localhost:3000`.

## Base URLs

- **REST base URL**: `http://localhost:${APP_PORT}`
- **GraphQL endpoint**: `http://localhost:${APP_PORT}/graphql`

## Domínio: Tasks

### Campos da Task

- **id**: string (UUID)
- **name**: string (obrigatório)
- **description**: string (opcional)
- **status**: enum `PENDING | IN_PROGRESS | DONE`
- **priority**: enum `LOW | MEDIUM | HIGH`
- **createdAt**: Date ISO
- **updatedAt**: Date ISO
- **deletedAt**: Date ISO (nullable) — preenchido no soft delete

### Regras importantes

- **Soft delete**: `DELETE /tasks/:id` marca `deletedAt` (não remove fisicamente).
- **Listagem (GraphQL)**: por padrão **não retorna** tasks com `deletedAt` preenchido.
- **Validação**: a API usa `class-validator` com `ValidationPipe` (campos desconhecidos são descartados).

## REST API (CRUD)

### Criar task

**POST** `/tasks`

Body (JSON):

```json
{
  "name": "Minha task",
  "description": "Opcional",
  "status": "PENDING",
  "priority": "MEDIUM"
}
```

Respostas:
- **201**:

```json
{
  "message": "Task criada com sucesso",
  "task": {
    "id": "uuid",
    "name": "Minha task",
    "description": "Opcional",
    "status": "PENDING",
    "priority": "MEDIUM",
    "createdAt": "2025-12-16T00:00:00.000Z",
    "updatedAt": "2025-12-16T00:00:00.000Z",
    "deletedAt": null
  }
}
```

- **400** (validação):

```json
{
  "statusCode": 400,
  "message": [
    "O nome é obrigatório.",
    "O nome deve ser uma string."
  ],
  "error": "Bad Request"
}
```

### Atualizar task (parcial)

**PUT** `/tasks/:id`

Body (JSON) — pode enviar apenas os campos que deseja alterar:

```json
{
  "name": "Novo nome"
}
```

Respostas:
- **200**:

```json
{
  "message": "Task atualizada com sucesso",
  "task": {
    "id": "uuid",
    "name": "Novo nome",
    "description": "Opcional",
    "status": "PENDING",
    "priority": "MEDIUM",
    "createdAt": "2025-12-16T00:00:00.000Z",
    "updatedAt": "2025-12-16T00:00:00.000Z",
    "deletedAt": null
  }
}
```

- **404** (id inexistente):

```json
{
  "statusCode": 404,
  "message": "Task não encontrada.",
  "error": "Not Found"
}
```

### Remover task (soft delete)

**DELETE** `/tasks/:id`

Respostas:
- **200**:

```json
{
  "message": "Task removida com sucesso"
}
```

- **404** (id inexistente):

```json
{
  "statusCode": 404,
  "message": {
    "message": "Task não encontrada.",
    "statusCode": 404
  },
  "error": "Not Found"
}
```

## GraphQL (listagem)

### Query `tasks`

Assinatura:

- `tasks(filters?: TaskFiltersInput, page?: number, limit?: number, order?: "ASC" | "DESC", orderBy?: string): [TaskEntity!]!`

`TaskFiltersInput`:
- `status?: TaskStatus`
- `priority?: TaskPriority`
- `search?: string` (substring case-insensitive em `name`)

Exemplo (listar básico):

```graphql
query {
  tasks {
    id
    name
    status
    priority
    createdAt
  }
}
```

Exemplo (filtros + paginação + ordenação):

```graphql
query {
  tasks(
    filters: { status: PENDING, priority: HIGH, search: "bug" }
    page: 1
    limit: 10
    order: "DESC"
    orderBy: "createdAt"
  ) {
    id
    name
    status
    priority
  }
}
```

### Observação sobre paginação

A API aplica `page`/`limit` e ordenação internamente, mas a query `tasks` retorna **apenas o array** (não retorna `total`/metadata).

## Dicas de integração (frontend)

- **Apollo Client / urql**: aponte o endpoint para `/graphql`.
- **REST**: use as rotas `/tasks` para create/update/delete.
- **Enums**:
  - `TaskStatus`: `PENDING`, `IN_PROGRESS`, `DONE`
  - `TaskPriority`: `LOW`, `MEDIUM`, `HIGH`

## Troubleshooting

- **400 com `message: []`**: payload inválido (ex.: `priority` fora do enum, `name` ausente).
- **404**: `:id` não existe.
- **CORS**: o bootstrap atual não habilita CORS; se o frontend estiver em outro domínio/porta, habilite CORS no `main.ts`.


