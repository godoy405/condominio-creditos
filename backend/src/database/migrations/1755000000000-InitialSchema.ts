import { MigrationInterface, QueryRunner } from 'typeorm'

/**
 * Schema inicial completo — espelha as seções 2, 3 e 4 de
 * especificacao_tecnica_plataforma_creditos_condominios.md
 */
export class InitialSchema1755000000000 implements MigrationInterface {
  name = 'InitialSchema1755000000000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE EXTENSION IF NOT EXISTS "pgcrypto";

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
    `)

    await queryRunner.query(`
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

      CREATE TABLE condominios (
          id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          administradora_id       UUID NOT NULL REFERENCES administradoras(id) ON DELETE RESTRICT,
          nome                    VARCHAR(150) NOT NULL,
          cnpj                    VARCHAR(18) UNIQUE,
          endereco                TEXT,
          sindico_id              UUID REFERENCES users(id) ON DELETE SET NULL,
          percentual_condominio   DECIMAL(5,2) NOT NULL DEFAULT 60.00,
          saldo_creditos_cache    DECIMAL(14,2) NOT NULL DEFAULT 0.00,
          status                  status_generico NOT NULL DEFAULT 'pendente',
          created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
          CONSTRAINT chk_percentual_condominio CHECK (percentual_condominio BETWEEN 0 AND 100)
      );
      CREATE INDEX idx_condominios_administradora ON condominios(administradora_id);
      CREATE INDEX idx_condominios_sindico ON condominios(sindico_id);

      CREATE TABLE blocos (
          id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          condominio_id   UUID NOT NULL REFERENCES condominios(id) ON DELETE CASCADE,
          nome            VARCHAR(100) NOT NULL,
          status          BOOLEAN NOT NULL DEFAULT true,
          UNIQUE(condominio_id, nome)
      );
      CREATE INDEX idx_blocos_condominio ON blocos(condominio_id);

      CREATE TABLE unidades (
          id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          bloco_id    UUID NOT NULL REFERENCES blocos(id) ON DELETE CASCADE,
          numero      VARCHAR(20) NOT NULL,
          status      status_generico NOT NULL DEFAULT 'ativo',
          UNIQUE(bloco_id, numero)
      );
      CREATE INDEX idx_unidades_bloco ON unidades(bloco_id);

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

      CREATE TABLE categorias (
          id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          parent_id   UUID REFERENCES categorias(id) ON DELETE SET NULL,
          nome        VARCHAR(100) NOT NULL,
          tipo        categoria_tipo NOT NULL,
          status      BOOLEAN NOT NULL DEFAULT true
      );
      CREATE INDEX idx_categorias_tipo ON categorias(tipo);
      CREATE INDEX idx_categorias_parent ON categorias(parent_id);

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

      CREATE TABLE campanhas (
          id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          nome                VARCHAR(150) NOT NULL,
          descricao           TEXT,
          percentual_extra    DECIMAL(5,2) NOT NULL DEFAULT 0,
          escopo              campanha_escopo NOT NULL DEFAULT 'global',
          escopo_id           UUID,
          data_inicio         DATE NOT NULL,
          data_fim             DATE NOT NULL,
          status              status_generico NOT NULL DEFAULT 'ativo',
          created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
          CONSTRAINT chk_campanha_periodo CHECK (data_fim >= data_inicio)
      );
      CREATE INDEX idx_campanhas_escopo ON campanhas(escopo, escopo_id);
      CREATE INDEX idx_campanhas_periodo ON campanhas(data_inicio, data_fim);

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

      CREATE TABLE extrato_creditos (
          id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          condominio_id       UUID NOT NULL REFERENCES condominios(id) ON DELETE RESTRICT,
          cashback_id         UUID REFERENCES cashbacks(id) ON DELETE RESTRICT,
          tipo                extrato_tipo NOT NULL,
          origem              VARCHAR(50) NOT NULL,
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

      CREATE TABLE amortizacoes (
          id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          condominio_id       UUID NOT NULL REFERENCES condominios(id) ON DELETE RESTRICT,
          extrato_debito_id   UUID REFERENCES extrato_creditos(id) ON DELETE SET NULL,
          valor               DECIMAL(12,2) NOT NULL,
          competencia         VARCHAR(7) NOT NULL,
          boleto_referencia   VARCHAR(150),
          status              status_generico NOT NULL DEFAULT 'pendente',
          created_by          UUID REFERENCES users(id) ON DELETE SET NULL,
          created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
          CONSTRAINT chk_valor_amortizacao_positivo CHECK (valor > 0)
      );
      CREATE INDEX idx_amortizacoes_condominio ON amortizacoes(condominio_id);
      CREATE INDEX idx_amortizacoes_competencia ON amortizacoes(competencia);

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
    `)

    await queryRunner.query(`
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

      CREATE OR REPLACE FUNCTION fn_bloquear_alteracao_extrato()
      RETURNS TRIGGER AS $$
      BEGIN
          RAISE EXCEPTION 'Lançamentos em extrato_creditos são imutáveis. Use um lançamento de estorno.';
      END;
      $$ LANGUAGE plpgsql;

      CREATE TRIGGER trg_extrato_bloqueia_update
          BEFORE UPDATE OR DELETE ON extrato_creditos
          FOR EACH ROW EXECUTE FUNCTION fn_bloquear_alteracao_extrato();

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
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tables = [
      'refresh_tokens',
      'notificacoes',
      'auditoria_logs',
      'amortizacoes',
      'extrato_creditos',
      'cashbacks',
      'solicitacoes_servicos',
      'pedido_itens',
      'pedidos',
      'campanhas',
      'servicos',
      'produtos',
      'parceiros',
      'categorias',
      'unidade_moradores',
      'unidades',
      'blocos',
      'condominios',
      'users',
      'administradoras',
    ]
    for (const table of tables) {
      await queryRunner.query(`DROP TABLE IF EXISTS ${table} CASCADE;`)
    }

    const functions = [
      'fn_recalcular_valor_pedido',
      'fn_validar_transicao_credito',
      'fn_bloquear_alteracao_extrato',
      'fn_atualizar_saldo_condominio',
      'fn_set_updated_at',
    ]
    for (const fn of functions) {
      await queryRunner.query(`DROP FUNCTION IF EXISTS ${fn} CASCADE;`)
    }

    const types = [
      'user_tipo',
      'status_generico',
      'vinculo_tipo',
      'categoria_tipo',
      'pedido_status',
      'payment_status',
      'solicitacao_status',
      'credito_status',
      'extrato_tipo',
      'campanha_escopo',
      'notificacao_canal',
    ]
    for (const type of types) {
      await queryRunner.query(`DROP TYPE IF EXISTS ${type} CASCADE;`)
    }
  }
}
