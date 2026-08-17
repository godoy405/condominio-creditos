import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm'

export type ExtratoTipo = 'credito' | 'debito' | 'estorno'

@Entity({ name: 'extrato_creditos' })
export class ExtratoCredito {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ name: 'condominio_id', type: 'uuid' })
  condominioId: string

  @Column({ name: 'cashback_id', type: 'uuid', nullable: true })
  cashbackId: string | null

  @Column({ type: 'enum', enum: ['credito', 'debito', 'estorno'], enumName: 'extrato_tipo' })
  tipo: ExtratoTipo

  @Column({ length: 50 })
  origem: string

  @Column({ name: 'referencia_id', type: 'uuid' })
  referenciaId: string

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  valor: number

  @Column({ name: 'saldo_anterior', type: 'decimal', precision: 14, scale: 2 })
  saldoAnterior: number

  @Column({ name: 'saldo_posterior', type: 'decimal', precision: 14, scale: 2 })
  saldoPosterior: number

  @Column({ type: 'text', nullable: true })
  descricao: string | null

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy: string | null

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date
}
