import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import pg from "pg";

const { Pool } = pg;
const requiredEnvironment = [
  "DB_USER",
  "DB_PASSWORD",
  "DB_HOST",
  "DB_PORT",
  "DB_NAME",
];

function getDatabaseConfig() {
  const missing = requiredEnvironment.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(
      `Configuracao ausente no backend/.env: ${missing.join(", ")}.`,
    );
  }

  const port = Number(process.env.DB_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DB_PORT deve ser um numero entre 1 e 65535.");
  }

  return {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port,
    database: process.env.DB_NAME,
  };
}

function isValidId(value) {
  return /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0;
}

function isValidCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validUserFields(body) {
  return (
    body &&
    typeof body.nome === "string" &&
    body.nome.trim().length > 0 &&
    typeof body.email === "string" &&
    body.email.trim().length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
  );
}

function isFutureDateTime(value) {
  if (typeof value !== "string" || value.trim() === "") {
    return false;
  }
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && timestamp > Date.now();
}

const app = Fastify({ logger: true });

app.setErrorHandler((error, request, reply) => {
  request.log.error(error);
  if (error.code === "23505") {
    return reply.status(409).send({ erro: "Este email ja esta cadastrado." });
  }
  if (error.statusCode && error.statusCode < 500) {
    return reply.status(error.statusCode).send({ erro: error.message });
  }
  return reply.status(500).send({ erro: "Erro interno ao processar a solicitacao." });
});

app.register(cors, {
  origin: "http://localhost:5173",
});

let pool;

app.get("/", async () => ({ mensagem: "API Roblox Hub ativa." }));

app.get("/usuarios", async (request, reply) => {
  const busca =
    typeof request.query.busca === "string" ? request.query.busca.trim() : "";
  const result = await pool.query(
    `SELECT id, nome, email
     FROM usuarios
     WHERE nome ILIKE $1
     ORDER BY nome ASC`,
    [`%${busca}%`],
  );
  return reply.send(result.rows);
});

app.post("/usuarios", async (request, reply) => {
  const { nome, email } = request.body ?? {};
  if (!validUserFields(request.body)) {
    return reply.status(400).send({
      erro: "Informe um nome e um email valido.",
    });
  }

  const result = await pool.query(
    `INSERT INTO usuarios (nome, email)
     VALUES ($1, $2)
     RETURNING id, nome, email`,
    [nome.trim(), email.trim()],
  );
  return reply.status(201).send(result.rows[0]);
});

app.put("/usuarios/:id", async (request, reply) => {
  const { id } = request.params;
  if (!isValidId(id) || !validUserFields(request.body)) {
    return reply.status(400).send({
      erro: "Informe um id valido, nome e email valido.",
    });
  }

  const { nome, email } = request.body;
  const result = await pool.query(
    `UPDATE usuarios
     SET nome = $1, email = $2
     WHERE id = $3
     RETURNING id, nome, email`,
    [nome.trim(), email.trim(), Number(id)],
  );
  if (result.rowCount === 0) {
    return reply.status(404).send({ erro: "Jogador nao encontrado." });
  }
  return reply.send(result.rows[0]);
});

app.delete("/usuarios/:id", async (request, reply) => {
  const { id } = request.params;
  if (!isValidId(id)) {
    return reply.status(400).send({ erro: "Informe um id valido." });
  }

  try {
    const result = await pool.query(
      "DELETE FROM usuarios WHERE id = $1 RETURNING id",
      [Number(id)],
    );
    if (result.rowCount === 0) {
      return reply.status(404).send({ erro: "Jogador nao encontrado." });
    }
    return reply.send({ mensagem: "Jogador excluido com sucesso." });
  } catch (error) {
    if (error.code === "23503") {
      return reply.status(409).send({
        erro: "Nao e possivel excluir um jogador que possui sessoes agendadas.",
      });
    }
    throw error;
  }
});

app.get("/agendamentos", async (request, reply) => {
  const data = typeof request.query.data === "string" ? request.query.data : "";
  if (data && !isValidCalendarDate(data)) {
    return reply.status(400).send({ erro: "Use uma data valida no formato AAAA-MM-DD." });
  }

  const result = await pool.query(
    `SELECT a.id, a.data_hora, a.usuario_id, u.nome AS jogador_nome
     FROM agendamentos AS a
     INNER JOIN usuarios AS u ON u.id = a.usuario_id
     WHERE ($1 = '' OR (a.data_hora >= $1::date
       AND a.data_hora < ($1::date + INTERVAL '1 day')))
     ORDER BY a.data_hora ASC`,
    [data],
  );
  return reply.send(result.rows);
});

app.post("/agendamentos", async (request, reply) => {
  const { data_hora: dataHora, usuario_id: usuarioId } = request.body ?? {};
  if (
    !isFutureDateTime(dataHora) ||
    (typeof usuarioId !== "number" && typeof usuarioId !== "string") ||
    !isValidId(String(usuarioId))
  ) {
    return reply.status(400).send({
      erro: "Informe uma data/hora futura e um jogador valido.",
    });
  }

  const user = await pool.query("SELECT id FROM usuarios WHERE id = $1", [
    Number(usuarioId),
  ]);
  if (user.rowCount === 0) {
    return reply.status(400).send({ erro: "O jogador informado nao existe." });
  }

  const result = await pool.query(
    `INSERT INTO agendamentos (data_hora, usuario_id)
     VALUES ($1, $2)
     RETURNING id, data_hora, usuario_id`,
    [dataHora, Number(usuarioId)],
  );
  return reply.status(201).send(result.rows[0]);
});

async function start() {
  try {
    pool = new Pool(getDatabaseConfig());
    await pool.query("SELECT 1");
    const port = Number(process.env.PORT || 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error("PORT deve ser um numero entre 1 e 65535.");
    }
    await app.listen({ port, host: "0.0.0.0" });
    console.log(`Servidor Roblox Hub na porta ${port}`);
  } catch (error) {
    app.log.error(error, "Falha ao iniciar o Roblox Hub.");
    if (pool) {
      await pool.end();
    }
    process.exitCode = 1;
  }
}

start();
