import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { Condominio } from './entities/condominio.entity'
import { CreateCondominioDto } from './dto/create-condominio.dto'
import { UpdateCondominioDto } from './dto/update-condominio.dto'
import { ExtratoCredito } from '../creditos/entities/extrato-credito.entity'

@Injectable()
export class CondominiosService {
  constructor(
    @InjectRepository(Condominio)
    private readonly repository: Repository<Condominio>,
    @InjectRepository(ExtratoCredito)
    private readonly extratoRepository: Repository<ExtratoCredito>,
  ) {}

  findAll(administradoraId?: string): Promise<Condominio[]> {
    return this.repository.find({
      where: administradoraId ? { administradoraId } : {},
      order: { nome: 'ASC' },
    })
  }

  async findOne(id: string): Promise<Condominio> {
    const condominio = await this.repository.findOne({ where: { id } })
    if (!condominio) throw new NotFoundException('Condomínio não encontrado.')
    return condominio
  }

  create(dto: CreateCondominioDto): Promise<Condominio> {
    return this.repository.save(this.repository.create(dto))
  }

  async update(id: string, dto: UpdateCondominioDto): Promise<Condominio> {
    const condominio = await this.findOne(id)
    Object.assign(condominio, dto)
    return this.repository.save(condominio)
  }

  async remove(id: string): Promise<void> {
    const condominio = await this.findOne(id)
    await this.repository.remove(condominio)
  }

  async getCreditos(id: string) {
    const condominio = await this.findOne(id)
    return {
      condominioId: condominio.id,
      saldoAtual: Number(condominio.saldoCreditosCache),
    }
  }

  async getExtrato(id: string) {
    await this.findOne(id)
    return this.extratoRepository.find({
      where: { condominioId: id },
      order: { createdAt: 'DESC' },
      take: 100,
    })
  }
}
