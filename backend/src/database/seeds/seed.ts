import 'reflect-metadata'
import * as bcrypt from 'bcryptjs'

import { AppDataSource } from '../data-source'

async function seed() {
  await AppDataSource.initialize()

  const senhaHash = await bcrypt.hash('senha123', 10)

  await AppDataSource.transaction(async (manager) => {
    const [administradora] = await manager.query(
      `INSERT INTO administradoras (nome, cnpj, email, telefone)
       VALUES ('Administradora Modelo', '12.345.678/0001-90', 'contato@administradoramodelo.com.br', '(11) 4000-0000')
       RETURNING id`,
    )

    const [superAdmin] = await manager.query(
      `INSERT INTO users (nome, email, senha_hash, tipo, status)
       VALUES ('Super Admin', 'admin@condominioplus.com.br', $1, 'super_admin', 'ativo')
       RETURNING id`,
      [senhaHash],
    )

    const [sindico] = await manager.query(
      `INSERT INTO users (administradora_id, nome, email, senha_hash, tipo, status)
       VALUES ($1, 'Maria Síndica', 'sindico@condominioplus.com.br', $2, 'sindico', 'ativo')
       RETURNING id`,
      [administradora.id, senhaHash],
    )

    const [morador] = await manager.query(
      `INSERT INTO users (administradora_id, nome, email, senha_hash, tipo, status)
       VALUES ($1, 'João Morador', 'morador@condominioplus.com.br', $2, 'morador', 'ativo')
       RETURNING id`,
      [administradora.id, senhaHash],
    )

    const [adminAdministradora] = await manager.query(
      `INSERT INTO users (administradora_id, nome, email, senha_hash, tipo, status)
       VALUES ($1, 'Carlos Administradora', 'administradora@condominioplus.com.br', $2, 'administradora', 'ativo')
       RETURNING id`,
      [administradora.id, senhaHash],
    )

    const [parceiroUser] = await manager.query(
      `INSERT INTO users (nome, email, senha_hash, tipo, status)
       VALUES ('Loja Parceira', 'parceiro@condominioplus.com.br', $1, 'parceiro', 'ativo')
       RETURNING id`,
      [senhaHash],
    )

    const [condominio] = await manager.query(
      `INSERT INTO condominios (administradora_id, nome, cnpj, endereco, sindico_id, percentual_condominio, status)
       VALUES ($1, 'Residencial Jardim das Flores', '98.765.432/0001-10', 'Rua das Flores, 123', $2, 60, 'ativo')
       RETURNING id`,
      [administradora.id, sindico.id],
    )

    const [bloco] = await manager.query(
      `INSERT INTO blocos (condominio_id, nome) VALUES ($1, 'Bloco A') RETURNING id`,
      [condominio.id],
    )

    const [unidade] = await manager.query(
      `INSERT INTO unidades (bloco_id, numero) VALUES ($1, '101') RETURNING id`,
      [bloco.id],
    )

    await manager.query(
      `INSERT INTO unidade_moradores (unidade_id, user_id, tipo_vinculo) VALUES ($1, $2, 'proprietario')`,
      [unidade.id, morador.id],
    )

    const [categoria] = await manager.query(
      `INSERT INTO categorias (nome, tipo) VALUES ('Supermercado', 'produto') RETURNING id`,
    )

    const [parceiro] = await manager.query(
      `INSERT INTO parceiros (user_id, categoria_id, nome_fantasia, razao_social, cnpj, percentual_comissao, status)
       VALUES ($1, $2, 'Supermercado Bom Preço', 'Bom Preço Comércio Ltda', '11.222.333/0001-44', 10, 'ativo')
       RETURNING id`,
      [parceiroUser.id, categoria.id],
    )

    const [produto] = await manager.query(
      `INSERT INTO produtos (parceiro_id, categoria_id, nome, descricao, preco, estoque)
       VALUES ($1, $2, 'Cesta básica família', 'Itens essenciais para o mês', 189.90, 50)
       RETURNING id`,
      [parceiro.id, categoria.id],
    )

    const [pedido] = await manager.query(
      `INSERT INTO pedidos (usuario_id, condominio_id, parceiro_id, valor_total, valor_comissao, valor_credito, percentual_credito_aplicado, status, payment_status)
       VALUES ($1, $2, $3, 189.90, 18.99, 11.39, 60, 'concluido', 'aprovado')
       RETURNING id`,
      [morador.id, condominio.id, parceiro.id],
    )

    await manager.query(
      `INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, valor_unitario, valor_total)
       VALUES ($1, $2, 1, 189.90, 189.90)`,
      [pedido.id, produto.id],
    )

    const [cashback] = await manager.query(
      `INSERT INTO cashbacks (pedido_id, condominio_id, valor_base, percentual, valor_credito, status, available_at)
       VALUES ($1, $2, 18.99, 60, 11.39, 'disponivel', now())
       RETURNING id`,
      [pedido.id, condominio.id],
    )

    await manager.query(
      `INSERT INTO extrato_creditos (condominio_id, cashback_id, tipo, origem, referencia_id, valor, saldo_anterior, saldo_posterior, descricao, created_by)
       VALUES ($1, $2, 'credito', 'pedido', $3, 11.39, 0, 11.39, 'Compra Supermercado Bom Preço', $4)`,
      [condominio.id, cashback.id, pedido.id, morador.id],
    )

    console.log('Seed concluído com sucesso.')
    console.log('Contas de demonstração (senha: senha123):')
    console.log(`  super_admin     -> admin@condominioplus.com.br`)
    console.log(`  administradora  -> administradora@condominioplus.com.br`)
    console.log(`  sindico         -> sindico@condominioplus.com.br`)
    console.log(`  morador         -> morador@condominioplus.com.br`)
    console.log(`  parceiro        -> parceiro@condominioplus.com.br`)
    void superAdmin
    void adminAdministradora
  })

  await AppDataSource.destroy()
}

seed().catch((error) => {
  console.error('Falha ao executar o seed:', error)
  process.exit(1)
})
