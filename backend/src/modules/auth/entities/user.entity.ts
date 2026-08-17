import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

export type UserTipo = 'super_admin' | 'administradora' | 'sindico' | 'morador' | 'parceiro'
export type StatusGenerico = 'ativo' | 'inativo' | 'pendente' | 'bloqueado'

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ name: 'administradora_id', type: 'uuid', nullable: true })
  administradoraId: string | null

  @Column({ length: 150 })
  nome: string

  @Index()
  @Column({ length: 150, unique: true })
  email: string

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefone: string | null

  @Column({ name: 'senha_hash', length: 255 })
  senhaHash: string

  @Index()
  @Column({ type: 'enum', enum: ['super_admin', 'administradora', 'sindico', 'morador', 'parceiro'], enumName: 'user_tipo' })
  tipo: UserTipo

  @Column({ name: 'mfa_enabled', default: false })
  mfaEnabled: boolean

  @Column({ name: 'mfa_secret', type: 'varchar', length: 255, nullable: true })
  mfaSecret: string | null

  @Column({ type: 'enum', enum: ['ativo', 'inativo', 'pendente', 'bloqueado'], enumName: 'status_generico', default: 'pendente' })
  status: StatusGenerico

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date
}
