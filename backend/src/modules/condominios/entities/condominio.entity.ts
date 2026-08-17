import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

import type { StatusGenerico } from '../../auth/entities/user.entity'

@Entity({ name: 'condominios' })
export class Condominio {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ name: 'administradora_id', type: 'uuid' })
  administradoraId: string

  @Column({ length: 150 })
  nome: string

  @Column({ type: 'varchar', length: 18, nullable: true, unique: true })
  cnpj: string | null

  @Column({ type: 'text', nullable: true })
  endereco: string | null

  @Column({ name: 'sindico_id', type: 'uuid', nullable: true })
  sindicoId: string | null

  @Column({ name: 'percentual_condominio', type: 'decimal', precision: 5, scale: 2, default: 60 })
  percentualCondominio: number

  @Column({ name: 'saldo_creditos_cache', type: 'decimal', precision: 14, scale: 2, default: 0 })
  saldoCreditosCache: number

  @Column({ type: 'enum', enum: ['ativo', 'inativo', 'pendente', 'bloqueado'], enumName: 'status_generico', default: 'pendente' })
  status: StatusGenerico

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date
}
