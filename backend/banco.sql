-- Crie/selecione o banco roblox_hub no pgAdmin antes de executar este arquivo.

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS agendamentos (
    id SERIAL PRIMARY KEY,
    data_hora TIMESTAMP NOT NULL,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id)
);

CREATE INDEX IF NOT EXISTS idx_usuarios_nome
    ON usuarios (nome);

CREATE INDEX IF NOT EXISTS idx_agendamentos_data_hora
    ON agendamentos (data_hora);

CREATE INDEX IF NOT EXISTS idx_agendamentos_usuario_id
    ON agendamentos (usuario_id);

-- Exemplo de ALTER TABLE que pode ser executado novamente.
ALTER TABLE usuarios
    ADD COLUMN IF NOT EXISTS nickname VARCHAR(50);

-- Jogadores de demonstracao; nao duplica emails ja existentes.
INSERT INTO usuarios (nome, email)
SELECT demo.nome, demo.email
FROM (
    VALUES
        ('Luna Pixel'::varchar(120), 'luna@robloxhub.demo'::varchar(255)),
        ('Theo Blocks'::varchar(120), 'theo@robloxhub.demo'::varchar(255)),
        ('Mia Obby'::varchar(120), 'mia@robloxhub.demo'::varchar(255))
) AS demo(nome, email)
WHERE NOT EXISTS (
    SELECT 1
    FROM usuarios existentes
    WHERE existentes.email = demo.email
);

-- Sessoes de demonstracao ligadas aos jogadores existentes.
-- Nao duplica sessoes com a mesma data e jogador.
INSERT INTO agendamentos (data_hora, usuario_id)
SELECT demo.data_hora, usuarios.id
FROM (
    VALUES
        ('2030-06-15 14:00:00'::timestamp, 'luna@robloxhub.demo'::text),
        ('2030-06-16 16:30:00'::timestamp, 'theo@robloxhub.demo'::text),
        ('2030-06-17 18:00:00'::timestamp, 'mia@robloxhub.demo'::text)
) AS demo(data_hora, email)
INNER JOIN usuarios ON usuarios.email = demo.email
WHERE NOT EXISTS (
    SELECT 1
    FROM agendamentos existentes
    WHERE existentes.usuario_id = usuarios.id
      AND existentes.data_hora = demo.data_hora
);

-- Exemplo de INSERT sem duplicacao.
INSERT INTO usuarios (nome, email)
SELECT 'Jogador Exemplo', 'exemplo@robloxhub.demo'
WHERE NOT EXISTS (
    SELECT 1
    FROM usuarios
    WHERE email = 'exemplo@robloxhub.demo'
);

-- SELECT com WHERE e ORDER BY.
SELECT id, nome, email
FROM usuarios
WHERE nome ILIKE '%luna%'
ORDER BY nome ASC;

-- UPDATE com WHERE.
UPDATE usuarios
SET nome = 'Luna Pixel Atualizada'
WHERE email = 'luna@robloxhub.demo';

-- DELETE com WHERE.
DELETE FROM usuarios
WHERE email = 'exemplo@robloxhub.demo';

-- INNER JOIN para mostrar cada sessao e o nome do jogador.
SELECT
    agendamentos.id,
    agendamentos.data_hora,
    usuarios.nome AS jogador
FROM agendamentos
INNER JOIN usuarios ON usuarios.id = agendamentos.usuario_id
ORDER BY agendamentos.data_hora ASC;