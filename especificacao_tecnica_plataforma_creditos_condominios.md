# Especificação Técnica — Plataforma de Benefícios e Créditos para Condomínios

> Este documento é a evolução técnica de `planejamento_plataforma_creditos_condominios.md` (seção 30 —
> "Próximo Passo Recomendado"). Ele serve como **contexto/skill** para agentes de IA de programação
> (Claude Code, Cursor, Gemini CLI etc.) implementarem o projeto por etapas, e como referência para a
> equipe de desenvolvimento.

---

## Índice

1. [Diagrama ER](#1-diagrama-er)
2. [Enums](#2-enums)
3. [SQL Completo (DDL)](#3-sql-completo-ddl)
4. [Triggers](#4-triggers)
5. [Estrutura do Backend (NestJS)](#5-estrutura-do-backend-nestjs)
6. [Estrutura do Frontend (React)](#6-estrutura-do-frontend-react)
7. [API REST](#7-api-rest)
8. [Autenticação](#8-autenticação)
9. [RBAC](#9-rbac)
10. [Multi-tenancy](#10-multi-tenancy)
11. [Motor de Cálculo de Créditos](#11-motor-de-cálculo-de-créditos)
12. [Ledger Financeiro](#12-ledger-financeiro)
13. [Fluxo de Pedidos](#13-fluxo-de-pedidos)
14. [Fluxo de Serviços](#14-fluxo-de-serviços)
15. [Fluxo de Utilização de Créditos](#15-fluxo-de-utilização-de-créditos)
16. [Dashboard](#16-dashboard)
17. [Wireframes das Telas](#17-wireframes-das-telas)
18. [Regras de Negócio](#18-regras-de-negócio)
19. [Plano de Implantação](#19-plano-de-implantação)

---

## 1. Diagrama ER

```mermaid
erDiagram
    ADMINISTRADORAS ||--o{ USERS : "emprega/gerencia"
    ADMINISTRADORAS ||--o{ CONDOMINIOS : "gerencia"
    CONDOMINIOS ||--o{ BLOCOS : possui
    BLOCOS ||--o{ UNIDADES : possui
    UNIDADES ||--o{ UNIDADE_MORADORES : vincula
    USERS ||--o{ UNIDADE_MORADORES : reside
    CONDOMINIOS ||--o| USERS : "sindico_id"

    CATEGORIAS ||--o{ CATEGORIAS : "parent_id"
    CATEGORIAS ||--o{ PRODUTOS : classifica
    CATEGORIAS ||--o{ SERVICOS : classifica
    CATEGORIAS ||--o{ PARCEIROS : classifica

    USERS ||--o| PARCEIROS : "user_id (opcional)"
    PARCEIROS ||--o{ PRODUTOS : oferece
    PARCEIROS ||--o{ SERVICOS : oferece
    PARCEIROS ||--o{ PEDIDOS : recebe
    PARCEIROS ||--o{ SOLICITACOES_SERVICOS : recebe

    USERS ||--o{ PEDIDOS : realiza
    CONDOMINIOS ||--o{ PEDIDOS : gera
    PEDIDOS ||--o{ PEDIDO_ITENS : contem
    PRODUTOS ||--o{ PEDIDO_ITENS : referencia

    USERS ||--o{ SOLICITACOES_SERVICOS : solicita
    CONDOMINIOS ||--o{ SOLICITACOES_SERVICOS : gera
    SERVICOS ||--o{ SOLICITACOES_SERVICOS : referencia

    PEDIDOS ||--o| CASHBACKS : gera
    SOLICITACOES_SERVICOS ||--o| CASHBACKS : gera
    CONDOMINIOS ||--o{ CASHBACKS : acumula
    CASHBACKS ||--o{ EXTRATO_CREDITOS : lanca

    CONDOMINIOS ||--o{ EXTRATO_CREDITOS : possui
    CONDOMINIOS ||--o{ AMORTIZACOES : utiliza
    EXTRATO_CREDITOS ||--o| AMORTIZACOES : referencia

    CAMPANHAS ||--o{ CASHBACKS : "influencia percentual"

    USERS ||--o{ AUDITORIA_LOGS : gera
    USERS ||--o{ NOTIFICACOES : recebe
    USERS ||--o{ REFRESH_TOKENS : possui
```

**Observações de modelagem:**

- `users` é a tabela única de identidade para todos os perfis (`super_admin`, `administradora`,
  `sindico`, `morador`, `parceiro`), diferenciados pelo campo `tipo`. Isso simplifica autenticação e
  RBAC (um único fluxo de login para todo o sistema).
- `parceiros` referencia `users.id` opcionalmente (`user_id`) — o parceiro pode logar na plataforma
  para gerenciar catálogo e pedidos.
- `unidade_moradores` é uma tabela associativa N:N entre `unidades` e `users`, pois uma unidade pode
  ter mais de um morador vinculado (proprietário, cônjuge, inquilino, dependente).
- `condominios.saldo_creditos` do planejamento original vira um **campo cache** (`saldo_creditos_cache`),
  nunca a fonte de verdade — a fonte de verdade é o somatório de `extrato_creditos` (ver [Regra 1](#18-regras-de-negócio)).

---

## 2. Enums

```sql
CREATE TYPE user_tipo AS ENUM (
    'super_admin', 'administradora', 'sindico', 'morador', 'parceiro'
);

CREATE TYPE status_generico AS ENUM (
    'ativo', 'inativo', 'pendente', 'bloqueado'
);

CREATE TYPE vinculo_tipo AS ENUM (
    'proprietario', 'inquilino', 'dependente'
);

CREATE TYPE categoria_tipo AS ENUM (
    'produto', 'servico', 'parceiro'
);

CREATE TYPE pedido_status AS ENUM (
    'aguardando_pagamento', 'pago', 'em_preparo', 'enviado', 'concluido', 'cancelado'
);

CREATE TYPE payment_status AS ENUM (
    'pendente', 'aprovado', 'recusado', 'estornado'
);

CREATE TYPE solicitacao_status AS ENUM (
    'solicitado', 'agendado', 'em_andamento', 'concluido', 'cancelado'
);

CREATE TYPE credito_status AS ENUM (
    'pendente', 'disponivel', 'reservado', 'utilizado', 'estornado', 'cancelado'
);

CREATE TYPE extrato_tipo AS ENUM (
    'credito', 'debito', 'estorno'
);

CREATE TYPE campanha_escopo AS ENUM (
    'global', 'condominio', 'parceiro', 'categoria'
);

CREATE TYPE notificacao_canal AS ENUM (
    'email', 'whatsapp', 'push', 'interna'
);
```

---

## 3. SQL Completo (DDL)

```sql
-- Extensões
CREATE EXTENSION IF NOT EXISTS "pgcrypto"; -- gen_random_uuid()

-- =========================================================
-- ADMINISTRADORAS
-- =========================================================
CREATE TABLE administradoras (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome            VARCHAR(150) NOT NULL,
    cnpj            VARCHAR(18) NOT NULL UNIQUE,
    email           VARCHAR(150) NOT NULL,
    telefone        VARCHAR(20),
    status          status_generico NOT NULL DEFAULT 'ativo',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================================================
-- USERS (identidade única de todos os perfis)
-- =========================================================
CREATE TABLE users (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    administradora_id   UUID REFERENCES administradoras(id) ON DELETE SET NULL,
    nome                VARCHAR(150) NOT NULL,
    email               VARCHAR(150) NOT NULL UNIQUE,
    telefone            VARCHAR(20),
    senha_hash          VARCHAR(255) NOT NULL,
    tipo                user_tipo NOT NULL,
    mfa_enabled         BOOLEAN NOT NULL DEFAULT false,
    mfa_secret          VARCHAR(255),
    status              status_generico NOT NULL DEFAULT 'pendente',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_tipo ON users(tipo);
CREATE INDEX idx_users_administradora ON users(administradora_id);

-- =========================================================
-- CONDOMINIOS
-- =========================================================
CREATE TABLE condominios (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    administradora_id       UUID NOT NULL REFERENCES administradoras(id) ON DELETE RESTRICT,
    nome                    VARCHAR(150) NOT NULL,
    cnpj                    VARCHAR(18) UNIQUE,
    endereco                TEXT,
    sindico_id              UUID REFERENCES users(id) ON DELETE SET NULL,
    percentual_condominio   DECIMAL(5,2) NOT NULL DEFAULT 60.00, -- % da comissão destinado ao condomínio
    saldo_creditos_cache    DECIMAL(14,2) NOT NULL DEFAULT 0.00, -- cache; fonte de verdade = extrato_creditos
    status                  status_generico NOT NULL DEFAULT 'pendente',
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_percentual_condominio CHECK (percentual_condominio BETWEEN 0 AND 100)
);
CREATE INDEX idx_condominios_administradora ON condominios(administradora_id);
CREATE INDEX idx_condominios_sindico ON condominios(sindico_id);

-- =========================================================
-- BLOCOS
-- =========================================================
CREATE TABLE blocos (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    condominio_id   UUID NOT NULL REFERENCES condominios(id) ON DELETE CASCADE,
    nome            VARCHAR(100) NOT NULL,
    status          BOOLEAN NOT NULL DEFAULT true,
    UNIQUE(condominio_id, nome)
);
CREATE INDEX idx_blocos_condominio ON blocos(condominio_id);

-- =========================================================
-- UNIDADES
-- =========================================================
CREATE TABLE unidades (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bloco_id    UUID NOT NULL REFERENCES blocos(id) ON DELETE CASCADE,
    numero      VARCHAR(20) NOT NULL,
    status      status_generico NOT NULL DEFAULT 'ativo',
    UNIQUE(bloco_id, numero)
);
CREATE INDEX idx_unidades_bloco ON unidades(bloco_id);

-- =========================================================
-- UNIDADE_MORADORES (N:N unidades <-> users)
-- =========================================================
CREATE TABLE unidade_moradores (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unidade_id      UUID NOT NULL REFERENCES unidades(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tipo_vinculo    vinculo_tipo NOT NULL DEFAULT 'proprietario',
    principal       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(unidade_id, user_id)
);
CREATE INDEX idx_unidade_moradores_unidade ON unidade_moradores(unidade_id);
CREATE INDEX idx_unidade_moradores_user ON unidade_moradores(user_id);

-- =========================================================
-- CATEGORIAS (produtos, serviços e parceiros)
-- =========================================================
CREATE TABLE categorias (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id   UUID REFERENCES categorias(id) ON DELETE SET NULL,
    nome        VARCHAR(100) NOT NULL,
    tipo        categoria_tipo NOT NULL,
    status      BOOLEAN NOT NULL DEFAULT true
);
CREATE INDEX idx_categorias_tipo ON categorias(tipo);
CREATE INDEX idx_categorias_parent ON categorias(parent_id);

-- =========================================================
-- PARCEIROS
-- =========================================================
CREATE TABLE parceiros (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID REFERENCES users(id) ON DELETE SET NULL,
    categoria_id            UUID REFERENCES categorias(id) ON DELETE SET NULL,
    nome_fantasia           VARCHAR(150) NOT NULL,
    razao_social            VARCHAR(150) NOT NULL,
    cnpj                    VARCHAR(18) NOT NULL UNIQUE,
    percentual_comissao     DECIMAL(5,2) NOT NULL DEFAULT 10.00,
    status                  status_generico NOT NULL DEFAULT 'pendente',
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_percentual_comissao CHECK (percentual_comissao BETWEEN 0 AND 100)
);
CREATE INDEX idx_parceiros_categoria ON parceiros(categoria_id);

-- =========================================================
-- PRODUTOS
-- =========================================================
CREATE TABLE produtos (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parceiro_id     UUID NOT NULL REFERENCES parceiros(id) ON DELETE CASCADE,
    categoria_id    UUID REFERENCES categorias(id) ON DELETE SET NULL,
    nome            VARCHAR(150) NOT NULL,
    descricao       TEXT,
    preco           DECIMAL(12,2) NOT NULL,
    estoque         INTEGER NOT NULL DEFAULT 0,
    status          status_generico NOT NULL DEFAULT 'ativo',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_preco_positivo CHECK (preco >= 0),
    CONSTRAINT chk_estoque_nao_negativo CHECK (estoque >= 0)
);
CREATE INDEX idx_produtos_parceiro ON produtos(parceiro_id);
CREATE INDEX idx_produtos_categoria ON produtos(categoria_id);

-- =========================================================
-- SERVICOS
-- =========================================================
CREATE TABLE servicos (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parceiro_id     UUID NOT NULL REFERENCES parceiros(id) ON DELETE CASCADE,
    categoria_id    UUID REFERENCES categorias(id) ON DELETE SET NULL,
    nome            VARCHAR(150) NOT NULL,
    descricao       TEXT,
    valor           DECIMAL(12,2) NOT NULL,
    status          status_generico NOT NULL DEFAULT 'ativo',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_valor_positivo CHECK (valor >= 0)
);
CREATE INDEX idx_servicos_parceiro ON servicos(parceiro_id);
CREATE INDEX idx_servicos_categoria ON servicos(categoria_id);

-- =========================================================
-- CAMPANHAS
-- =========================================================
CREATE TABLE campanhas (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome                VARCHAR(150) NOT NULL,
    descricao           TEXT,
    percentual_extra    DECIMAL(5,2) NOT NULL DEFAULT 0,
    escopo              campanha_escopo NOT NULL DEFAULT 'global',
    escopo_id           UUID, -- id de condominio/parceiro/categoria, conforme 'escopo'
    data_inicio         DATE NOT NULL,
    data_fim             DATE NOT NULL,
    status              status_generico NOT NULL DEFAULT 'ativo',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_campanha_periodo CHECK (data_fim >= data_inicio)
);
CREATE INDEX idx_campanhas_escopo ON campanhas(escopo, escopo_id);
CREATE INDEX idx_campanhas_periodo ON campanhas(data_inicio, data_fim);

-- =========================================================
-- PEDIDOS
-- =========================================================
CREATE TABLE pedidos (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id                  UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    condominio_id               UUID NOT NULL REFERENCES condominios(id) ON DELETE RESTRICT,
    parceiro_id                 UUID NOT NULL REFERENCES parceiros(id) ON DELETE RESTRICT,
    valor_total                 DECIMAL(12,2) NOT NULL,
    valor_comissao              DECIMAL(12,2) NOT NULL,
    valor_credito               DECIMAL(12,2) NOT NULL DEFAULT 0,
    percentual_credito_aplicado DECIMAL(5,2) NOT NULL,
    status                      pedido_status NOT NULL DEFAULT 'aguardando_pagamento',
    payment_status              payment_status NOT NULL DEFAULT 'pendente',
    payment_provider            VARCHAR(50),
    payment_id                  VARCHAR(150),
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_valor_total_positivo CHECK (valor_total >= 0)
);
CREATE INDEX idx_pedidos_usuario ON pedidos(usuario_id);
CREATE INDEX idx_pedidos_condominio ON pedidos(condominio_id);
CREATE INDEX idx_pedidos_parceiro ON pedidos(parceiro_id);
CREATE INDEX idx_pedidos_status ON pedidos(status);

-- =========================================================
-- PEDIDO_ITENS
-- =========================================================
CREATE TABLE pedido_itens (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pedido_id       UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    produto_id      UUID NOT NULL REFERENCES produtos(id) ON DELETE RESTRICT,
    quantidade      INTEGER NOT NULL,
    valor_unitario  DECIMAL(12,2) NOT NULL,
    valor_total     DECIMAL(12,2) NOT NULL,
    CONSTRAINT chk_quantidade_positiva CHECK (quantidade > 0)
);
CREATE INDEX idx_pedido_itens_pedido ON pedido_itens(pedido_id);
CREATE INDEX idx_pedido_itens_produto ON pedido_itens(produto_id);

-- =========================================================
-- SOLICITACOES_SERVICOS
-- =========================================================
CREATE TABLE solicitacoes_servicos (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id      UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    condominio_id   UUID NOT NULL REFERENCES condominios(id) ON DELETE RESTRICT,
    servico_id      UUID NOT NULL REFERENCES servicos(id) ON DELETE RESTRICT,
    parceiro_id     UUID NOT NULL REFERENCES parceiros(id) ON DELETE RESTRICT,
    valor           DECIMAL(12,2) NOT NULL,
    status          solicitacao_status NOT NULL DEFAULT 'solicitado',
    scheduled_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_solicitacoes_usuario ON solicitacoes_servicos(usuario_id);
CREATE INDEX idx_solicitacoes_condominio ON solicitacoes_servicos(condominio_id);
CREATE INDEX idx_solicitacoes_parceiro ON solicitacoes_servicos(parceiro_id);

-- =========================================================
-- CASHBACKS (créditos gerados por pedido/solicitação)
-- =========================================================
CREATE TABLE cashbacks (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pedido_id                   UUID REFERENCES pedidos(id) ON DELETE RESTRICT,
    solicitacao_servico_id      UUID REFERENCES solicitacoes_servicos(id) ON DELETE RESTRICT,
    condominio_id               UUID NOT NULL REFERENCES condominios(id) ON DELETE RESTRICT,
    campanha_id                 UUID REFERENCES campanhas(id) ON DELETE SET NULL,
    valor_base                  DECIMAL(12,2) NOT NULL,
    percentual                  DECIMAL(5,2) NOT NULL,
    valor_credito                DECIMAL(12,2) NOT NULL,
    status                      credito_status NOT NULL DEFAULT 'pendente',
    available_at                TIMESTAMPTZ,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_origem_unica CHECK (
        (pedido_id IS NOT NULL AND solicitacao_servico_id IS NULL) OR
        (pedido_id IS NULL AND solicitacao_servico_id IS NOT NULL)
    )
);
CREATE INDEX idx_cashbacks_condominio ON cashbacks(condominio_id);
CREATE INDEX idx_cashbacks_status ON cashbacks(status);
CREATE UNIQUE INDEX uq_cashbacks_pedido ON cashbacks(pedido_id) WHERE pedido_id IS NOT NULL;
CREATE UNIQUE INDEX uq_cashbacks_solicitacao ON cashbacks(solicitacao_servico_id) WHERE solicitacao_servico_id IS NOT NULL;

-- =========================================================
-- EXTRATO_CREDITOS (ledger — fonte de verdade do saldo)
-- =========================================================
CREATE TABLE extrato_creditos (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    condominio_id       UUID NOT NULL REFERENCES condominios(id) ON DELETE RESTRICT,
    cashback_id         UUID REFERENCES cashbacks(id) ON DELETE RESTRICT,
    tipo                extrato_tipo NOT NULL,
    origem              VARCHAR(50) NOT NULL, -- 'pedido' | 'solicitacao_servico' | 'amortizacao' | 'ajuste_manual'
    referencia_id       UUID NOT NULL,
    valor               DECIMAL(12,2) NOT NULL,
    saldo_anterior      DECIMAL(14,2) NOT NULL,
    saldo_posterior     DECIMAL(14,2) NOT NULL,
    descricao           TEXT,
    created_by          UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_valor_nao_zero CHECK (valor <> 0)
);
CREATE INDEX idx_extrato_condominio ON extrato_creditos(condominio_id);
CREATE INDEX idx_extrato_created_at ON extrato_creditos(created_at);
CREATE INDEX idx_extrato_origem ON extrato_creditos(origem, referencia_id);

-- =========================================================
-- AMORTIZACOES (uso dos créditos para abater boleto)
-- =========================================================
CREATE TABLE amortizacoes (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    condominio_id       UUID NOT NULL REFERENCES condominios(id) ON DELETE RESTRICT,
    extrato_debito_id   UUID REFERENCES extrato_creditos(id) ON DELETE SET NULL,
    valor               DECIMAL(12,2) NOT NULL,
    competencia         VARCHAR(7) NOT NULL, -- formato 'YYYY-MM'
    boleto_referencia   VARCHAR(150),
    status              status_generico NOT NULL DEFAULT 'pendente',
    created_by          UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_valor_amortizacao_positivo CHECK (valor > 0)
);
CREATE INDEX idx_amortizacoes_condominio ON amortizacoes(condominio_id);
CREATE INDEX idx_amortizacoes_competencia ON amortizacoes(competencia);

-- =========================================================
-- AUDITORIA_LOGS
-- =========================================================
CREATE TABLE auditoria_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id      UUID REFERENCES users(id) ON DELETE SET NULL,
    acao            VARCHAR(100) NOT NULL,
    entidade        VARCHAR(100) NOT NULL,
    entidade_id     UUID,
    valor_anterior  JSONB,
    valor_novo      JSONB,
    ip              INET,
    user_agent      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_auditoria_entidade ON auditoria_logs(entidade, entidade_id);
CREATE INDEX idx_auditoria_usuario ON auditoria_logs(usuario_id);
CREATE INDEX idx_auditoria_created_at ON auditoria_logs(created_at);

-- =========================================================
-- NOTIFICACOES
-- =========================================================
CREATE TABLE notificacoes (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tipo        VARCHAR(50) NOT NULL,
    canal       notificacao_canal NOT NULL DEFAULT 'interna',
    titulo      VARCHAR(150) NOT NULL,
    mensagem    TEXT NOT NULL,
    lida        BOOLEAN NOT NULL DEFAULT false,
    enviado_em  TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notificacoes_usuario ON notificacoes(usuario_id, lida);

-- =========================================================
-- REFRESH_TOKENS
-- =========================================================
CREATE TABLE refresh_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash  VARCHAR(255) NOT NULL,
    expires_at  TIMESTAMPTZ NOT NULL,
    revoked_at  TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE UNIQUE INDEX uq_refresh_tokens_hash ON refresh_tokens(token_hash);
```

---

## 4. Triggers

```sql
-- =========================================================
-- 4.1 updated_at automático
-- =========================================================
CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_condominios_updated_at BEFORE UPDATE ON condominios
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_parceiros_updated_at BEFORE UPDATE ON parceiros
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_produtos_updated_at BEFORE UPDATE ON produtos
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_servicos_updated_at BEFORE UPDATE ON servicos
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_pedidos_updated_at BEFORE UPDATE ON pedidos
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_solicitacoes_updated_at BEFORE UPDATE ON solicitacoes_servicos
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_cashbacks_updated_at BEFORE UPDATE ON cashbacks
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- =========================================================
-- 4.2 Atualização do saldo_creditos_cache do condomínio
--     sempre que um lançamento é inserido em extrato_creditos.
--     O cache é só uma otimização de leitura — extrato_creditos
--     continua sendo a fonte de verdade (ver Regra 1, seção 18).
-- =========================================================
CREATE OR REPLACE FUNCTION fn_atualizar_saldo_condominio()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE condominios
    SET saldo_creditos_cache = NEW.saldo_posterior
    WHERE id = NEW.condominio_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_extrato_atualiza_saldo
    AFTER INSERT ON extrato_creditos
    FOR EACH ROW EXECUTE FUNCTION fn_atualizar_saldo_condominio();

-- =========================================================
-- 4.3 Impedir alteração/exclusão de lançamentos do ledger
--     (imutabilidade — Regra 1 e Regra 2, seção 18)
-- =========================================================
CREATE OR REPLACE FUNCTION fn_bloquear_alteracao_extrato()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Lançamentos em extrato_creditos são imutáveis. Use um lançamento de estorno.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_extrato_bloqueia_update
    BEFORE UPDATE OR DELETE ON extrato_creditos
    FOR EACH ROW EXECUTE FUNCTION fn_bloquear_alteracao_extrato();

-- =========================================================
-- 4.4 Validar transições de status do crédito (cashbacks)
--     pendente -> disponivel -> (reservado) -> utilizado
--     pendente/disponivel -> estornado/cancelado
-- =========================================================
CREATE OR REPLACE FUNCTION fn_validar_transicao_credito()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status = 'utilizado' AND NEW.status <> 'utilizado' THEN
        RAISE EXCEPTION 'Crédito já utilizado não pode mudar de status.';
    END IF;
    IF OLD.status IN ('estornado', 'cancelado') THEN
        RAISE EXCEPTION 'Crédito estornado/cancelado é terminal.';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_cashbacks_valida_transicao
    BEFORE UPDATE OF status ON cashbacks
    FOR EACH ROW EXECUTE FUNCTION fn_validar_transicao_credito();

-- =========================================================
-- 4.5 Recalcular valor_total do pedido a partir dos itens
-- =========================================================
CREATE OR REPLACE FUNCTION fn_recalcular_valor_pedido()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE pedidos
    SET valor_total = (
        SELECT COALESCE(SUM(valor_total), 0) FROM pedido_itens WHERE pedido_id = COALESCE(NEW.pedido_id, OLD.pedido_id)
    )
    WHERE id = COALESCE(NEW.pedido_id, OLD.pedido_id);
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_pedido_itens_recalcula
    AFTER INSERT OR UPDATE OR DELETE ON pedido_itens
    FOR EACH ROW EXECUTE FUNCTION fn_recalcular_valor_pedido();
```

---

## 5. Estrutura do Backend (NestJS)

```text
backend/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   │
│   ├── common/
│   │   ├── decorators/          (@Roles, @CurrentUser, @Tenant)
│   │   ├── guards/               (JwtAuthGuard, RolesGuard, TenantGuard)
│   │   ├── interceptors/         (AuditInterceptor, TransformInterceptor)
│   │   ├── filters/               (HttpExceptionFilter)
│   │   ├── pipes/                 (ValidationPipe custom)
│   │   └── utils/
│   │
│   ├── config/
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   └── env.validation.ts
│   │
│   ├── database/
│   │   ├── migrations/
│   │   └── seeds/
│   │
│   ├── modules/
│   │   ├── auth/                 (login, refresh, MFA, logout)
│   │   ├── users/
│   │   ├── administradoras/
│   │   ├── condominios/
│   │   ├── blocos/
│   │   ├── unidades/
│   │   ├── categorias/
│   │   ├── parceiros/
│   │   ├── produtos/
│   │   ├── servicos/
│   │   ├── campanhas/
│   │   ├── pedidos/
│   │   ├── solicitacoes-servicos/
│   │   ├── creditos/             (cashbacks + extrato + motor de cálculo)
│   │   ├── amortizacoes/
│   │   ├── dashboard/
│   │   ├── relatorios/
│   │   ├── notificacoes/
│   │   └── auditoria/
│   │
│   └── shared/
│       ├── ledger/                (LedgerService — único ponto de escrita em extrato_creditos)
│       └── payments/              (PaymentProviderInterface, AsaasAdapter, MercadoPagoAdapter)
│
├── test/
├── .env.example
├── nest-cli.json
└── package.json
```

**Convenção de módulo** (exemplo `modules/creditos/`):

```text
creditos/
├── creditos.module.ts
├── creditos.controller.ts
├── creditos.service.ts
├── dto/
│   ├── criar-cashback.dto.ts
│   └── utilizar-credito.dto.ts
├── entities/
│   ├── cashback.entity.ts
│   └── extrato-credito.entity.ts
└── creditos.service.spec.ts
```

- Cada módulo de negócio expõe apenas seu `Controller` + `Service`; qualquer escrita em
  `extrato_creditos` **deve** passar pelo `LedgerService` compartilhado (nunca INSERT direto
  espalhado pelos módulos) — reforça a Regra 1 do ledger.
- `TenantGuard` injeta `condominio_id`/`administradora_id` do JWT no contexto da requisição e todo
  `Service` filtra queries por esse escopo (ver seção 10).

---

## 6. Estrutura do Frontend (React)

```text
frontend/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── ui/                  (shadcn/ui — button, input, dialog, table...)
│   │   ├── Header/
│   │   ├── Sidebar/
│   │   ├── Cards/                (StatCard, CreditBalanceCard)
│   │   ├── Tables/                (DataTable genérica)
│   │   ├── Charts/                (usa recharts — ver skill dataviz)
│   │   ├── Forms/
│   │   └── Modals/
│   │
│   ├── pages/
│   │   ├── Login/
│   │   ├── Dashboard/
│   │   │   ├── SuperAdmin/
│   │   │   ├── Administradora/
│   │   │   ├── Sindico/
│   │   │   └── Morador/
│   │   ├── Condominios/
│   │   ├── Moradores/
│   │   ├── Unidades/
│   │   ├── Marketplace/
│   │   ├── Produtos/
│   │   ├── Servicos/
│   │   ├── Parceiros/
│   │   ├── Pedidos/
│   │   ├── Creditos/             (extrato + saldo + amortização)
│   │   ├── Boletos/
│   │   └── Relatorios/
│   │
│   ├── services/                 (Axios; 1 arquivo por recurso da API)
│   │   ├── api.ts                 (instância axios + interceptor de refresh token)
│   │   ├── auth.ts
│   │   ├── condominios.ts
│   │   ├── moradores.ts
│   │   ├── pedidos.ts
│   │   ├── parceiros.ts
│   │   └── creditos.ts
│   │
│   ├── hooks/                     (useAuth, useCreditos, usePermissao)
│   ├── contexts/                  (AuthContext, TenantContext)
│   ├── routes/                    (AppRoutes.tsx, ProtectedRoute.tsx, roleGuard)
│   ├── types/                     (espelham os DTOs do backend)
│   ├── utils/                     (formatCurrency, formatDate)
│   └── App.tsx
│
├── .env.example
├── index.html
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

- Roteamento por perfil: `ProtectedRoute` lê `tipo` do usuário no `AuthContext` e redireciona para o
  dashboard correspondente (`/dashboard/super-admin`, `/dashboard/administradora`,
  `/dashboard/sindico`, `/dashboard/morador`). Parceiros têm sua própria área (`/parceiro/*`).
- React Query gerencia cache/estado de servidor; Context API fica restrita a auth/tenant (estado de
  sessão), não a dados de domínio.

---

## 7. API REST

### Autenticação
```text
POST   /auth/login
POST   /auth/register
POST   /auth/refresh
POST   /auth/logout
POST   /auth/mfa/verify
```

### Administradoras (super_admin)
```text
GET    /administradoras
POST   /administradoras
GET    /administradoras/:id
PUT    /administradoras/:id
DELETE /administradoras/:id
```

### Condomínios
```text
GET    /condominios
POST   /condominios
GET    /condominios/:id
PUT    /condominios/:id
DELETE /condominios/:id
GET    /condominios/:id/creditos
GET    /condominios/:id/extrato
```

### Blocos / Unidades
```text
GET    /condominios/:condominioId/blocos
POST   /condominios/:condominioId/blocos
GET    /blocos/:id/unidades
POST   /blocos/:id/unidades
POST   /unidades/:id/moradores          (vincula morador à unidade)
DELETE /unidades/:id/moradores/:userId
```

### Moradores
```text
GET    /moradores
POST   /moradores
GET    /moradores/:id
PUT    /moradores/:id
```

### Categorias
```text
GET    /categorias
POST   /categorias
PUT    /categorias/:id
DELETE /categorias/:id
```

### Parceiros
```text
GET    /parceiros
POST   /parceiros
GET    /parceiros/:id
PUT    /parceiros/:id
PATCH  /parceiros/:id/status
GET    /parceiros/:id/vendas
GET    /parceiros/:id/comissoes
```

### Produtos / Serviços
```text
GET    /produtos
POST   /produtos
GET    /produtos/:id
PUT    /produtos/:id
DELETE /produtos/:id

GET    /servicos
POST   /servicos
GET    /servicos/:id
PUT    /servicos/:id
```

### Campanhas
```text
GET    /campanhas
POST   /campanhas
PUT    /campanhas/:id
PATCH  /campanhas/:id/status
```

### Pedidos
```text
GET    /pedidos
POST   /pedidos
GET    /pedidos/:id
PUT    /pedidos/:id/status
POST   /pedidos/:id/pagamento/webhook     (callback do provedor de pagamento)
```

### Solicitações de Serviço
```text
GET    /solicitacoes-servicos
POST   /solicitacoes-servicos
GET    /solicitacoes-servicos/:id
PUT    /solicitacoes-servicos/:id/status
```

### Créditos
```text
GET    /condominios/:id/creditos
GET    /condominios/:id/extrato
POST   /creditos/:id/utilizar
POST   /creditos/:id/estornar
GET    /creditos/simular              (simula valor de crédito antes da compra)
```

### Amortizações / Boletos
```text
GET    /condominios/:id/amortizacoes
POST   /amortizacoes
GET    /condominios/:id/boletos
```

### Dashboard / Relatórios
```text
GET    /dashboard/super-admin
GET    /dashboard/condominios/:id
GET    /dashboard/moradores/:id

GET    /relatorios/condominios/:id
GET    /relatorios/administradoras/:id
GET    /relatorios/parceiros/:id
```

### Notificações
```text
GET    /notificacoes
PATCH  /notificacoes/:id/lida
```

Todos os endpoints (exceto `/auth/*` e webhooks de pagamento) exigem `Authorization: Bearer <jwt>` e
respeitam o escopo de tenant do usuário autenticado (ver seção 10).

---

## 8. Autenticação

```text
1. POST /auth/login { email, senha }
   → valida credenciais (bcrypt/argon2)
   → se mfa_enabled: retorna { mfaRequired: true, mfaToken }
   → senão: gera access_token (JWT, 15min) + refresh_token (opaco, 7-30 dias, hash salvo em refresh_tokens)

2. POST /auth/mfa/verify { mfaToken, code }
   → valida TOTP
   → gera access_token + refresh_token

3. Cliente usa access_token no header Authorization em toda requisição.

4. Quando access_token expira (401), o Axios interceptor chama:
   POST /auth/refresh { refresh_token }
   → valida hash no banco, checa expires_at/revoked_at
   → gera novo par de tokens (rotação: invalida o refresh_token antigo)

5. POST /auth/logout { refresh_token }
   → marca refresh_token.revoked_at = now()
```

**Claims do JWT (access_token):**
```json
{
  "sub": "user.id",
  "tipo": "sindico",
  "administradora_id": "uuid | null",
  "condominio_ids": ["uuid", "..."],
  "iat": 0,
  "exp": 0
}
```

- Senhas: Argon2id (preferencial) ou bcrypt custo ≥ 12.
- Refresh tokens: armazenados como hash (nunca em texto puro), com rotação a cada uso.
- MFA: TOTP (Google Authenticator / Authy), opcional por usuário, obrigatório para `super_admin`.

---

## 9. RBAC

Matriz resumida de permissões por recurso (✅ = full CRUD, 👁️ = leitura, 🔶 = escopo restrito ao próprio tenant, ❌ = sem acesso):

| Recurso                | super_admin | administradora | sindico | morador | parceiro |
|-------------------------|:---:|:---:|:---:|:---:|:---:|
| Administradoras         | ✅ | 👁️ (própria) | ❌ | ❌ | ❌ |
| Condomínios              | ✅ | 🔶 (das suas) | 👁️ (o seu) | 👁️ (o seu) | ❌ |
| Blocos / Unidades        | ✅ | 🔶 | 🔶 (o seu) | 👁️ (a sua) | ❌ |
| Moradores                 | ✅ | 🔶 | 🔶 (do seu condomínio) | 👁️ (próprio perfil) | ❌ |
| Parceiros                  | ✅ | 👁️ | 👁️ | 👁️ | 🔶 (o seu) |
| Produtos / Serviços        | ✅ | 👁️ | 👁️ | 👁️ | 🔶 (os seus) |
| Pedidos                    | ✅ | 👁️ (dos seus condomínios) | 👁️ (do seu condomínio) | 🔶 (os seus) | 🔶 (recebidos) |
| Créditos / Extrato          | ✅ | 👁️ | 👁️ (do seu condomínio) | 👁️ (impacto gerado) | ❌ |
| Amortizações                | ✅ | 🔶 | 👁️ (solicita) | ❌ | ❌ |
| Campanhas                    | ✅ | 👁️ | ❌ | ❌ | ❌ |
| Relatórios                    | ✅ (globais) | ✅ (das suas) | ✅ (do seu) | ❌ | ✅ (dos seus) |
| Configurações financeiras       | ✅ | ❌ | ❌ | ❌ | ❌ |

**Implementação:** decorator `@Roles('sindico', 'administradora')` + `RolesGuard` no NestJS; no
frontend, `usePermissao(recurso, acao)` esconde/desabilita ações na UI (a checagem real de segurança
sempre acontece no backend — a UI só evita chamadas inúteis).

---

## 10. Multi-tenancy

**Estratégia:** banco compartilhado (*shared database, shared schema*) com isolamento lógico por
coluna (`administradora_id` em `users`/`condominios`; `condominio_id` em praticamente todas as
tabelas de domínio). Escolhida em vez de schema-per-tenant ou database-per-tenant porque:

- Volume esperado (centenas/milhares de condomínios) não justifica overhead operacional de milhares
  de schemas/bancos.
- Relatórios cross-tenant do `super_admin` (item 26 do planejamento) ficam triviais com `WHERE`/`JOIN`
  em vez de fan-out entre bancos.

**Camadas de isolamento:**

1. **JWT** carrega `administradora_id` e a lista de `condominio_ids` acessíveis pelo usuário.
2. **`TenantGuard`** (NestJS) injeta esse escopo no `request.context` antes de qualquer `Controller`.
3. **Toda query de domínio** passa por um filtro obrigatório de tenant no `Service`
   (ex.: `WHERE condominio_id = ANY(:condominioIds)`), nunca deixado a critério do desenvolvedor do
   endpoint — idealmente encapsulado em um `BaseTenantRepository`.
4. **Row-Level Security (RLS) do PostgreSQL** como camada de defesa em profundidade (opcional na
   Fase 1, recomendado antes de ir a produção):
   ```sql
   ALTER TABLE condominios ENABLE ROW LEVEL SECURITY;
   CREATE POLICY tenant_isolation ON condominios
     USING (administradora_id = current_setting('app.current_administradora_id')::uuid
            OR current_setting('app.current_user_tipo') = 'super_admin');
   ```
   A aplicação define `SET app.current_administradora_id = '...'` por conexão/transação.
5. **`super_admin`** é o único perfil sem filtro de tenant (bypassa RLS via policy acima).

---

## 11. Motor de Cálculo de Créditos

Executado de forma síncrona ao confirmar um pedido/solicitação (dentro da mesma transação que grava
`cashbacks` + o primeiro lançamento em `extrato_creditos`).

```text
função calcularCredito(pedido):
    parceiro          = buscarParceiro(pedido.parceiro_id)
    condominio        = buscarCondominio(pedido.condominio_id)
    campanha          = buscarCampanhaAtiva(escopo: condominio | parceiro | categoria | global)

    percentual_comissao = resolverPercentual(
        prioridade: produto/serviço > categoria > parceiro > default
    )  // percentual_comissao do parceiro é o piso; pode ser sobrescrito por regra mais específica

    valor_comissao = pedido.valor_total * (percentual_comissao / 100)

    percentual_condominio = condominio.percentual_condominio
                             + (campanha?.percentual_extra ?? 0)

    valor_credito  = valor_comissao * (percentual_condominio / 100)
    valor_plataforma = valor_comissao - valor_credito

    retorna { valor_comissao, valor_credito, valor_plataforma, percentual_condominio }
```

- A **ordem de prioridade de configuração** (item 8 do planejamento: condomínio, parceiro, categoria,
  produto/serviço, campanha, período) é resolvida do mais específico para o mais genérico; a
  primeira regra encontrada nessa ordem vence.
- O resultado é persistido em `cashbacks` com `status = 'pendente'`.
- Cálculo é **idempotente**: reprocessar o mesmo `pedido_id` não gera novo cashback
  (`uq_cashbacks_pedido`/`uq_cashbacks_solicitacao` garantem isso no banco).

---

## 12. Ledger Financeiro

Toda alteração de saldo do condomínio é uma **partida em `extrato_creditos`**, nunca um `UPDATE`
direto em `saldo_creditos_cache` (ver trigger 4.3, que bloqueia update/delete no ledger).

**Regras de escrita (via `LedgerService`, único ponto de entrada):**

```text
função lancar(condominio_id, tipo, origem, referencia_id, valor, descricao, usuario):
    saldo_atual = obterSaldoAtual(condominio_id)   -- SELECT saldo_posterior do último lançamento

    se tipo == 'debito':
        assert saldo_atual >= valor, "saldo insuficiente"
        saldo_novo = saldo_atual - valor
    senão:
        saldo_novo = saldo_atual + valor

    INSERT INTO extrato_creditos (
        condominio_id, tipo, origem, referencia_id,
        valor, saldo_anterior, saldo_posterior, descricao, created_by
    ) VALUES (...)

    -- trigger 4.2 atualiza condominios.saldo_creditos_cache automaticamente
```

**Exemplo de ciclo completo (crédito → disponibilização → uso):**

| Evento | tipo | valor | saldo_anterior | saldo_posterior |
|---|---|---:|---:|---:|
| Pedido #123 pago → cashback pendente→disponível | credito | +30,00 | 0,00 | 30,00 |
| Serviço de limpeza confirmado | credito | +50,00 | 30,00 | 80,00 |
| Amortização aplicada ao boleto de competência 2026-08 | debito | -100,00 | ... | ... (bloqueado se saldo < 100) |
| Pedido #123 cancelado após crédito disponibilizado | estorno | -30,00 | ... | ... |

Isso implementa diretamente as **Regras 1, 2 e 3** da seção 18 do planejamento original: nada é
sobrescrito, estornos são lançamentos novos, e cada linha carrega `created_by`/`created_at` para
auditoria.

---

## 13. Fluxo de Pedidos

```mermaid
sequenceDiagram
    participant M as Morador
    participant FE as Frontend
    participant API as Backend
    participant PAY as Provedor Pagamento
    participant LEDGER as LedgerService

    M->>FE: Monta carrinho e finaliza compra
    FE->>API: POST /pedidos
    API->>API: valida estoque, calcula valor_total/comissão (motor de créditos)
    API-->>FE: pedido (status=aguardando_pagamento)
    FE->>PAY: redireciona/cobra pagamento
    PAY-->>API: webhook POST /pedidos/:id/pagamento/webhook
    API->>API: pedido.status = pago
    API->>LEDGER: cria cashback (status=pendente)
    API->>API: notifica parceiro (novo pedido)
    Note over API: parceiro atualiza status: em_preparo -> enviado -> concluido
    API->>LEDGER: ao concluir, cashback.status=disponivel -> lançamento de crédito
    LEDGER-->>API: extrato_creditos atualizado, saldo_creditos_cache atualizado
    API->>M: notificação "você gerou R$ X em créditos"
```

---

## 14. Fluxo de Serviços

```mermaid
sequenceDiagram
    participant M as Morador
    participant API as Backend
    participant P as Parceiro
    participant LEDGER as LedgerService

    M->>API: POST /solicitacoes-servicos
    API-->>P: notifica novo pedido de serviço
    P->>API: PUT status=agendado (define scheduled_at)
    P->>API: PUT status=em_andamento
    P->>API: PUT status=concluido
    API->>LEDGER: cria cashback + lançamento de crédito (mesma lógica de pedidos)
    API->>M: notificação de conclusão + crédito gerado
```

- Diferente de produtos, não há `payment webhook` obrigatório no fluxo padrão (cobrança pode ser
  direta pelo parceiro fora da plataforma na Fase 1); a Fase 2 pode acoplar pagamento também aqui.

---

## 15. Fluxo de Utilização de Créditos

```mermaid
sequenceDiagram
    participant S as Síndico/Administradora
    participant API as Backend
    participant LEDGER as LedgerService

    S->>API: POST /amortizacoes { condominio_id, valor, competencia, boleto_referencia }
    API->>API: valida saldo_creditos_cache >= valor (checagem otimista)
    API->>LEDGER: lancar(tipo=debito, origem='amortizacao', valor)
    LEDGER->>LEDGER: reconfirma saldo real via extrato_creditos (evita condição de corrida)
    alt saldo insuficiente
        LEDGER-->>API: erro "saldo insuficiente"
        API-->>S: 400 Bad Request
    else saldo suficiente
        LEDGER-->>API: lançamento criado
        API->>API: amortizacoes.status = confirmado, extrato_debito_id vinculado
        API-->>S: 201 Created
    end
```

- Concorrência: `LedgerService.lancar` deve rodar dentro de uma transação com `SELECT ... FOR UPDATE`
  na última linha de `extrato_creditos` do condomínio (ou lock a nível de aplicação) para evitar duas
  amortizações simultâneas lerem o mesmo saldo desatualizado.

---

## 16. Dashboard

Cada dashboard é uma query agregada (idealmente uma *view* ou *materialized view* refrescada
periodicamente para volumes grandes).

**`GET /dashboard/super-admin`**
```sql
SELECT
  (SELECT COUNT(*) FROM condominios) AS total_condominios,
  (SELECT COUNT(*) FROM users WHERE tipo = 'morador') AS total_moradores,
  (SELECT COUNT(*) FROM parceiros) AS total_parceiros,
  (SELECT COUNT(*) FROM pedidos) AS total_compras,
  (SELECT COUNT(*) FROM solicitacoes_servicos) AS total_servicos,
  (SELECT COALESCE(SUM(valor_total),0) FROM pedidos WHERE payment_status='aprovado') AS volume_financeiro,
  (SELECT COALESCE(SUM(valor),0) FROM extrato_creditos WHERE tipo='credito') AS creditos_gerados,
  (SELECT COALESCE(SUM(valor),0) FROM extrato_creditos WHERE tipo='debito') AS creditos_utilizados;
```

**`GET /dashboard/condominios/:id`** — número de moradores/unidades, compras, serviços, créditos
acumulados (`saldo_creditos_cache`), créditos utilizados (soma de débitos), economia gerada
(soma de amortizações), ranking de categorias mais usadas (`GROUP BY categorias.nome ORDER BY SUM(valor_total) DESC`).

**`GET /dashboard/moradores/:id`** — pedidos do usuário, créditos gerados para o condomínio
(soma de `cashbacks` originados por pedidos/solicitações desse `usuario_id`), histórico recente.

Todas as rotas de dashboard respeitam o filtro de tenant (seção 10) e cache de poucos minutos
(Redis, opcional na Fase 1) para reduzir carga em `COUNT`/`SUM` sobre tabelas grandes.

---

## 17. Wireframes das Telas

Representação textual (baixa fidelidade) das telas principais do MVP — cada bloco é uma região da
página.

**Login**
```text
┌─────────────────────────────┐
│         [Logo]               │
│  Email:    [______________]  │
│  Senha:    [______________]  │
│  [ ] Lembrar-me              │
│         [ Entrar ]           │
│  Esqueci minha senha          │
└─────────────────────────────┘
```

**Dashboard Síndico**
```text
┌───────────────────────────────────────────────────┐
│ Header: [Logo]  Condomínio X            [Avatar ▾] │
├────────────┬────────────────────────────────────────┤
│ Sidebar    │ [Saldo de Créditos: R$ 2.350,00]        │
│ - Dashboard│ [Moradores] [Unidades] [Compras] [Serv.]│
│ - Extrato  │                                          │
│ - Compras  │  Gráfico: Créditos gerados/mês           │
│ - Serviços │  Ranking de categorias mais usadas       │
│ - Moradores│  Últimas movimentações do extrato        │
│ - Relatórios│                                         │
└────────────┴────────────────────────────────────────┘
```

**Marketplace (Morador)**
```text
┌───────────────────────────────────────────────────┐
│ Header: busca [_______________] 🔍   Carrinho (2)   │
├────────────┬────────────────────────────────────────┤
│ Categorias │  [Card Produto] [Card Produto] [Card]  │
│ - Mercado  │  [Card Produto] [Card Produto] [Card]  │
│ - Farmácia │  ...                                    │
│ - Serviços │                                          │
└────────────┴────────────────────────────────────────┘
```

**Extrato de Créditos**
```text
┌───────────────────────────────────────────────────┐
│ Saldo atual: R$ 2.350,00                            │
│ [Filtro: Data ▾] [Filtro: Tipo ▾]                    │
├───────┬───────────────────┬────────┬────────┬───────┤
│ Data  │ Descrição          │ Crédito│ Débito │ Saldo │
├───────┼───────────────────┼────────┼────────┼───────┤
│ 10/08 │ Compra Supermercado│  30,00 │   -    │ 30,00 │
│ 11/08 │ Serviço de limpeza │  50,00 │   -    │ 80,00 │
│ 30/08 │ Amortização         │   -    │ 100,00 │ ...   │
└───────┴───────────────────┴────────┴────────┴───────┘
```

**Detalhe do Pedido (Parceiro)**
```text
┌───────────────────────────────────────────────────┐
│ Pedido #123           Status: [Em preparo ▾]        │
│ Cliente: João Silva — Unidade 101, Bloco A          │
│ Itens:                                               │
│  - 2x Produto A       R$ 100,00                     │
│  - 1x Produto B       R$  50,00                     │
│ Total: R$ 150,00   Comissão: R$ 15,00                │
│                     [ Atualizar Status ]             │
└───────────────────────────────────────────────────┘
```

---

## 18. Regras de Negócio

Consolida e formaliza as regras da seção 16 do planejamento original, já refletidas no schema/triggers acima.

1. **Ledger imutável** — nenhuma escrita direta em `saldo_creditos_cache`; todo o histórico vive em
   `extrato_creditos`, que é *append-only* (trigger 4.3). O saldo é sempre `saldo_posterior` do
   último lançamento do condomínio.
2. **Estorno nunca apaga** — cancelar um pedido após o crédito ter sido gerado cria um novo
   lançamento `tipo='estorno'` de valor negativo equivalente, mantendo o lançamento original intacto.
3. **Auditoria obrigatória** — toda operação financeira (criar cashback, lançar no extrato, aplicar
   amortização, alterar percentual de comissão) grava em `auditoria_logs` com usuário, IP, timestamp,
   valor anterior e valor novo (via `AuditInterceptor` no NestJS).
4. **Idempotência de cálculo** — um mesmo `pedido_id`/`solicitacao_servico_id` nunca gera mais de um
   `cashback` (garantido por índice único parcial).
5. **Transições de status de crédito são unidirecionais** — `utilizado`, `estornado` e `cancelado`
   são estados terminais (trigger 4.4).
6. **Resolução de percentual em cascata** — produto/serviço > categoria > parceiro > condomínio >
   default da plataforma; campanhas somam um percentual extra, nunca substituem a regra base.
7. **Saldo nunca fica negativo** — toda amortização (débito) valida saldo suficiente antes de
   confirmar, dentro da mesma transação que grava o lançamento (seção 15).
8. **Isolamento de tenant é responsabilidade do backend, não da UI** — front pode esconder botões,
   mas toda autorização real acontece em `Guards`/`Services` (seção 9 e 10).

---

## 19. Plano de Implantação

### Ambientes
```text
local        → docker-compose (Postgres + backend + frontend) para desenvolvimento
staging      → réplica de produção, dados sintéticos, usada para QA e homologação com administradoras piloto
produção     → Cloudflare → Reverse Proxy → Frontend (estático/CDN) + Backend (containers) → PostgreSQL gerenciado
```

### CI/CD (sugestão)
```text
1. Push/PR       → lint + testes unitários (backend e frontend) + build
2. Merge em main → build de imagens Docker, deploy automático em staging
3. Tag de release → deploy manual/aprovado em produção
```

### Checklist antes de abrir para o primeiro condomínio piloto
- [ ] Migrations aplicadas (schema completo da seção 3) + seeds de categorias padrão
- [ ] Autenticação (login, refresh, MFA para super_admin) funcionando ponta a ponta
- [ ] RBAC validado para os 5 perfis (testes de acesso negado/permitido)
- [ ] Motor de créditos testado com casos de: comissão padrão, campanha ativa, estorno de pedido
- [ ] Ledger testado sob concorrência (duas amortizações simultâneas não devem estourar saldo)
- [ ] Backup automático do PostgreSQL configurado
- [ ] Logs de auditoria acessíveis para o super_admin
- [ ] Política de privacidade e termos de uso publicados (LGPD — seção 18 do planejamento original)
- [ ] Integração de pagamento (ao menos 1 provedor: Asaas ou Mercado Pago) em modo sandbox testado

### Ordem de execução recomendada (retomando o Roadmap da seção 29 do planejamento)
1. Etapa 1 — Fundação: schema (seção 3), autenticação (seção 8), RBAC (seção 9), multi-tenancy (seção 10)
2. Etapa 2 — Condomínios: administradoras, condomínios, blocos, unidades, moradores (CRUDs)
3. Etapa 3 — Marketplace: parceiros, categorias, produtos, serviços, pedidos
4. Etapa 4 — Créditos: motor de cálculo (seção 11), ledger (seção 12), extrato, estornos
5. Etapa 5 — Financeiro: pagamentos, amortizações, relatórios
6. Etapa 6+ — Comunicação (WhatsApp/e-mail/push), IA, gamificação — conforme Fase 2/3 do MVP original

---

*Fim da especificação técnica. Consulte `planejamento_plataforma_creditos_condominios.md` para o
contexto de negócio original (perfis, modelo de receita, roadmap estratégico).*
