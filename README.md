# Roblox Hub

Aplicacao para cadastrar e pesquisar jogadores e agendar sessoes VIP. O backend usa Node.js, Fastify e PostgreSQL; o frontend usa React e Vite.

## Requisitos

- Node.js e npm
- PostgreSQL
- pgAdmin ou outro cliente PostgreSQL

## Configuracao do banco

1. No pgAdmin, crie o banco `roblox_hub`.
2. Selecione/conecte-se ao banco `roblox_hub` e execute `backend/banco.sql`. O script cria as tabelas, indices e dados de demonstracao; nao cria o banco.
3. Copie `backend/.env.example` para `backend/.env` e preencha as credenciais locais, incluindo `DB_PASSWORD`. O arquivo `.env` e ignorado pelo Git; nao compartilhe nem adicione sua senha ao repositorio.

## Instalar e iniciar

Em um terminal:

```powershell
cd backend
npm install
npm run dev
```

Em outro terminal:

```powershell
cd frontend
npm install
npm run dev
```

O backend inicia na porta configurada em `PORT` (3000 por padrao). O frontend fica em <http://localhost:5173>. Consulte `backend/referencias.http` para testar as rotas com a extensao REST Client do VS Code.

## Rotas principais

- `GET /`, `GET /usuarios?busca=...`
- `POST /usuarios`, `PUT /usuarios/:id`, `DELETE /usuarios/:id`
- `GET /agendamentos?data=AAAA-MM-DD`, `POST /agendamentos`

## Roteiro curto para o video

1. Mostre o `npm init` e explique o `package.json`, scripts e dependencias; depois apresente o Fastify e o `listen` na porta 3000.
2. Abra `referencias.http` e mostre como o REST Client executa requisicoes separadas por `###`.
3. No pgAdmin, explique as tabelas `usuarios` e `agendamentos`, a chave primaria e a chave estrangeira. Destaque `TIMESTAMP` para a data e hora da sessao.
4. Demonstre o CRUD e os status HTTP: `201` na criacao, `400` em dados invalidos e `404` quando o jogador nao existe. Explique os parametros de rota (`:id`) e de query (`busca` e `data`).
5. Mostre as consultas parametrizadas (`$1`, `$2`) e o `INNER JOIN` que associa cada sessao ao nome do jogador. Explique o CORS liberando o frontend local.
6. No frontend, apresente os componentes React, o fluxo de dados por props, `useState`, `useEffect` e `fetch`; finalize mostrando cadastro, pesquisa, agendamento e o modal de edicao.

Grave a demonstracao com suas proprias palavras; este roteiro nao foi gravado.
