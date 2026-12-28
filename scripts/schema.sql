CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  papel TEXT NOT NULL CHECK (papel IN ('responsavel', 'aluno')),
  nome TEXT NOT NULL,
  login TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  responsavel_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
  serie TEXT,
  semana_matematica INTEGER NOT NULL DEFAULT 1,
  semana_portugues INTEGER NOT NULL DEFAULT 1,
  falhas INTEGER NOT NULL DEFAULT 0,
  bloqueado_ate TIMESTAMPTZ,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((papel = 'aluno') = (responsavel_id IS NOT NULL))
);
-- Matérias incluídas depois da primeira publicação.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS semana_ingles INTEGER NOT NULL DEFAULT 1;
CREATE INDEX IF NOT EXISTS usuarios_responsavel ON usuarios (responsavel_id);

CREATE TABLE IF NOT EXISTS sessoes (
  token_hash TEXT PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira_em TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS tentativas (
  id SERIAL PRIMARY KEY,
  aluno_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  folha_id TEXT NOT NULL,
  versao INTEGER NOT NULL,
  data DATE NOT NULL,
  minutos INTEGER CHECK (minutos BETWEEN 1 AND 600),
  acertos INTEGER,
  total INTEGER NOT NULL,
  erradas INTEGER[] NOT NULL DEFAULT '{}',
  observacao TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (aluno_id, folha_id, versao),
  CHECK (acertos BETWEEN 0 AND total)
);

CREATE TABLE IF NOT EXISTS avancos (
  id SERIAL PRIMARY KEY,
  aluno_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  materia TEXT NOT NULL,
  de_semana INTEGER NOT NULL,
  para_semana INTEGER NOT NULL,
  manual BOOLEAN NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Assuntos que voltam para cada aluno, decididos quando a semana começa.
CREATE TABLE IF NOT EXISTS retomadas (
  aluno_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  folha_id TEXT NOT NULL,
  assuntos TEXT[] NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (aluno_id, folha_id)
);

-- Pedidos recentes de entrada e cadastro por endereço de rede, para barrar tentativas em massa.
CREATE TABLE IF NOT EXISTS limites (
  chave TEXT PRIMARY KEY,
  pedidos INTEGER NOT NULL,
  expira_em TIMESTAMPTZ NOT NULL
);
