import { Injectable } from '@nestjs/common'
import { InjectDataSource } from '@nestjs/typeorm'
import { DataSource } from 'typeorm'

@Injectable()
export class DashboardService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async getSuperAdmin() {
    const [row] = await this.dataSource.query(`
      SELECT
        (SELECT COUNT(*) FROM condominios) AS total_condominios,
        (SELECT COUNT(*) FROM users WHERE tipo = 'morador') AS total_moradores,
        (SELECT COUNT(*) FROM parceiros) AS total_parceiros,
        (SELECT COUNT(*) FROM pedidos) AS total_compras,
        (SELECT COUNT(*) FROM solicitacoes_servicos) AS total_servicos,
        (SELECT COALESCE(SUM(valor_total), 0) FROM pedidos WHERE payment_status = 'aprovado') AS volume_financeiro,
        (SELECT COALESCE(SUM(valor), 0) FROM extrato_creditos WHERE tipo = 'credito') AS creditos_gerados,
        (SELECT COALESCE(SUM(valor), 0) FROM extrato_creditos WHERE tipo = 'debito') AS creditos_utilizados,
        (SELECT COALESCE(SUM(valor_comissao - valor_credito), 0) FROM pedidos) AS receita_plataforma
    `)

    return {
      totalCondominios: Number(row.total_condominios),
      totalMoradores: Number(row.total_moradores),
      totalParceiros: Number(row.total_parceiros),
      totalCompras: Number(row.total_compras),
      totalServicos: Number(row.total_servicos),
      volumeFinanceiro: Number(row.volume_financeiro),
      creditosGerados: Number(row.creditos_gerados),
      creditosUtilizados: Number(row.creditos_utilizados),
      receitaPlataforma: Number(row.receita_plataforma),
    }
  }

  async getCondominio(condominioId: string) {
    const [resumo] = await this.dataSource.query(
      `
      SELECT
        (SELECT COUNT(*) FROM unidade_moradores um
           JOIN unidades u ON u.id = um.unidade_id
           JOIN blocos b ON b.id = u.bloco_id
           WHERE b.condominio_id = $1) AS total_moradores,
        (SELECT COUNT(*) FROM unidades u
           JOIN blocos b ON b.id = u.bloco_id
           WHERE b.condominio_id = $1) AS total_unidades,
        (SELECT COUNT(*) FROM pedidos WHERE condominio_id = $1) AS compras_realizadas,
        (SELECT COUNT(*) FROM solicitacoes_servicos WHERE condominio_id = $1) AS servicos_contratados,
        (SELECT saldo_creditos_cache FROM condominios WHERE id = $1) AS saldo_creditos,
        (SELECT COALESCE(SUM(valor), 0) FROM extrato_creditos WHERE condominio_id = $1 AND tipo = 'debito') AS creditos_utilizados,
        (SELECT COALESCE(SUM(valor), 0) FROM amortizacoes WHERE condominio_id = $1) AS economia_gerada
      `,
      [condominioId],
    )

    const ranking = await this.dataSource.query(
      `
      SELECT c.nome AS categoria, COALESCE(SUM(pi.valor_total), 0) AS valor
      FROM pedido_itens pi
      JOIN pedidos p ON p.id = pi.pedido_id
      JOIN produtos pr ON pr.id = pi.produto_id
      JOIN categorias c ON c.id = pr.categoria_id
      WHERE p.condominio_id = $1
      GROUP BY c.nome
      ORDER BY valor DESC
      LIMIT 5
      `,
      [condominioId],
    )

    return {
      totalMoradores: Number(resumo.total_moradores),
      totalUnidades: Number(resumo.total_unidades),
      comprasRealizadas: Number(resumo.compras_realizadas),
      servicosContratados: Number(resumo.servicos_contratados),
      saldoCreditos: Number(resumo.saldo_creditos ?? 0),
      creditosUtilizados: Number(resumo.creditos_utilizados),
      economiaGerada: Number(resumo.economia_gerada),
      rankingCategorias: ranking.map((r: { categoria: string; valor: string }) => ({
        categoria: r.categoria,
        valor: Number(r.valor),
      })),
    }
  }

  async getMorador(moradorId: string) {
    const [resumo] = await this.dataSource.query(
      `
      SELECT
        (SELECT COUNT(*) FROM pedidos WHERE usuario_id = $1) AS compras_realizadas,
        (SELECT COUNT(*) FROM solicitacoes_servicos WHERE usuario_id = $1) AS servicos_contratados,
        (
          SELECT COALESCE(SUM(cb.valor_credito), 0)
          FROM cashbacks cb
          LEFT JOIN pedidos p ON p.id = cb.pedido_id
          LEFT JOIN solicitacoes_servicos s ON s.id = cb.solicitacao_servico_id
          WHERE p.usuario_id = $1 OR s.usuario_id = $1
        ) AS creditos_gerados_condominio
      `,
      [moradorId],
    )

    const historico = await this.dataSource.query(
      `
      SELECT descricao, criado_em AS data, valor FROM (
        SELECT p.id, 'Pedido ' || p.id::text AS descricao, p.created_at AS criado_em, p.valor_credito AS valor
        FROM pedidos p WHERE p.usuario_id = $1
        UNION ALL
        SELECT s.id, 'Serviço ' || s.id::text AS descricao, s.created_at AS criado_em, 0 AS valor
        FROM solicitacoes_servicos s WHERE s.usuario_id = $1
      ) historico
      ORDER BY criado_em DESC
      LIMIT 5
      `,
      [moradorId],
    )

    return {
      comprasRealizadas: Number(resumo.compras_realizadas),
      servicosContratados: Number(resumo.servicos_contratados),
      creditosGeradosCondominio: Number(resumo.creditos_gerados_condominio),
      historicoRecente: historico.map((h: { descricao: string; data: string; valor: string }) => ({
        descricao: h.descricao,
        data: h.data,
        valor: Number(h.valor),
      })),
    }
  }
}
