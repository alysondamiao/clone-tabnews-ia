# AGENTS.md

Contexto geral e convenções do projeto para agentes de IA.

## Sobre o Projeto

- **Repositório:** `clone-tabnews-ia`
- **Objetivo:** Implementação de um clone do `tabnews.com.br` para o `curso.dev` utilizando agentes de IA.
- **Idioma:** Português do Brasil (`pt-BR`) para interface e documentação.

## Stack Principal

- **Framework:** Next.js (App Router em `app/`)
- **Biblioteca de UI:** React
- **Linguagem:** JavaScript
- **Gerenciador de pacotes:** npm

> Consulte `package.json` como fonte de verdade para versões de dependências e scripts adicionais.

## Comandos

```bash
npm run dev           # Inicia o servidor de desenvolvimento
npm run build         # Gera o build de produção
npm run start         # Inicia o servidor em modo de produção
npm run test          # Gera o build e executa os testes E2E com Vitest
npm run services:up   # Sobe os serviços locais via Docker Compose
npm run services:stop # Pausa os serviços locais
npm run services:down # Para e remove os containers dos serviços locais
```

## Organização Base

- `app/` — rotas, layouts e estilos da aplicação (Next.js App Router).
- `infra/` — arquivos de infraestrutura local e acesso a banco de dados (`compose.yaml`, `database.js`).
- `tests/` — testes E2E (executados contra o servidor Next.js e o banco de dados reais).
- `.env.development` — variáveis de ambiente e credenciais do ambiente de desenvolvimento local.
- `AGENTS.md` — fonte única de contexto compartilhado para agentes de IA (`CLAUDE.md` referencia este arquivo via `@AGENTS.md`).

## Regras de Testes

- **Obrigatoriedade de testes E2E por rota:** toda rota da aplicação (páginas e endpoints de API) deve possuir um teste E2E em `tests/` que acesse o servidor Next.js real e um banco de dados PostgreSQL real — não utilizar mocks para o servidor nem para o banco de dados.
- Antes de rodar `npm test` localmente, garanta que o banco local esteja em execução (`npm run services:up`).

## Fluxo de Trabalho Git (GitHub Flow)

- **Siga o GitHub Flow:** nunca faça commits diretamente na branch `main`. Todo trabalho deve ser desenvolvido em uma branch dedicada e integrado à `main` por meio de Pull Request (PR).
- **Parta sempre da `main` atualizada:** antes de criar uma nova branch, certifique-se de estar na `main` sincronizada com o remoto (`git checkout main && git pull --ff-only origin main`).
- **Integre via Pull Request:** envie a branch para o repositório remoto e abra um PR direcionado à `main` para revisão e validação antes do merge.
- **Limpeza após o merge:** após o merge do PR, volte para a `main`, atualize-a e apague tanto a branch remota quanto a branch local utilizada.
