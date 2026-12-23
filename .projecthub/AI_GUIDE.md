# Project Hub — Guia para IAs (.projecthub/project.json)

Este projeto usa o **Project Hub** para gerenciar identidade visual, tarefas, links, comandos e anotações localmente na pasta `.projecthub/`.

## Como ler e atualizar este arquivo
Qualquer agente de IA (Antigravity, Copilot, Cursor, etc.) pode ler e editar `.projecthub/project.json` diretamente para acompanhar o progresso do projeto.

### Estrutura do `project.json`
```json
{
  "displayName": "Nome exibido no card",
  "description": "Resumo curto do projeto",
  "color": "#6366f1",
  "icon": "🚀",
  "status": "active",
  "tags": ["React", "Node.js"],
  "runCommand": "npm run dev",
  "pinned": false,
  "archived": false,
  "tasks": [
    {
      "id": "1734000000000",
      "text": "Descrição da tarefa",
      "done": false
    }
  ],
  "links": [
    {
      "id": "1734000000001",
      "label": "GitHub",
      "url": "https://github.com/..."
    }
  ],
  "notes": "Anotações gerais do projeto"
}
```

### Regras ao editar via IA
1. **Sempre preserve os campos existentes** que você não precisa alterar.
2. **Para adicionar uma tarefa**: insira um objeto em `tasks` com `id` único (timestamp em string), `text` claro e `done: false`.
3. **Para concluir uma tarefa**: altere `done` de `false` para `true` no item correspondente.
4. **Valores válidos para `status`**: `"active"`, `"paused"` ou `"done"`.
5. Mantenha o JSON válido e codificado em UTF-8.
