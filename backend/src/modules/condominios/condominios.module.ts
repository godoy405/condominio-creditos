import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { Condominio } from './entities/condominio.entity'
import { ExtratoCredito } from '../creditos/entities/extrato-credito.entity'
import { CondominiosService } from './condominios.service'
import { CondominiosController } from './condominios.controller'

@Module({
  imports: [TypeOrmModule.forFeature([Condominio, ExtratoCredito])],
  controllers: [CondominiosController],
  providers: [CondominiosService],
  exports: [CondominiosService],
})
export class CondominiosModule {}
