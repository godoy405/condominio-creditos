import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { Administradora } from './entities/administradora.entity'
import { CreateAdministradoraDto } from './dto/create-administradora.dto'
import { UpdateAdministradoraDto } from './dto/update-administradora.dto'

@Injectable()
export class AdministradorasService {
  constructor(
    @InjectRepository(Administradora)
    private readonly repository: Repository<Administradora>,
  ) {}

  findAll(): Promise<Administradora[]> {
    return this.repository.find({ order: { nome: 'ASC' } })
  }

  async findOne(id: string): Promise<Administradora> {
    const administradora = await this.repository.findOne({ where: { id } })
    if (!administradora) throw new NotFoundException('Administradora não encontrada.')
    return administradora
  }

  create(dto: CreateAdministradoraDto): Promise<Administradora> {
    return this.repository.save(this.repository.create(dto))
  }

  async update(id: string, dto: UpdateAdministradoraDto): Promise<Administradora> {
    const administradora = await this.findOne(id)
    Object.assign(administradora, dto)
    return this.repository.save(administradora)
  }

  async remove(id: string): Promise<void> {
    const administradora = await this.findOne(id)
    await this.repository.remove(administradora)
  }
}
