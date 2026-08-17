import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

import type { StatusGenerico } from '../../auth/entities/user.entity'

@Entity({ name: 'administradoras' })
export class Administradora {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ length: 150 })
  nome: string

  @Column({ length: 18, unique: true })
  cnpj: string

  @Column({ length: 150 })
  email: string

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefone: string | null

  @Column({ type: 'enum', enum: ['ativo', 'inativo', 'pendente', 'bloqueado'], enumName: 'status_generico', default: 'ativo' })
  status: StatusGenerico

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date
}
