import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'

import { CondominiosService } from './condominios.service'
import { CreateCondominioDto } from './dto/create-condominio.dto'
import { UpdateCondominioDto } from './dto/update-condominio.dto'
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard'
import { RolesGuard } from '../../common/guards/roles.guard'
import { Roles } from '../../common/decorators/roles.decorator'

@Controller('condominios')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CondominiosController {
  constructor(private readonly service: CondominiosService) {}

  @Get()
  @Roles('super_admin', 'administradora')
  findAll(@Query('administradoraId') administradoraId?: string) {
    return this.service.findAll(administradoraId)
  }

  @Get(':id')
  @Roles('super_admin', 'administradora', 'sindico', 'morador')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id)
  }

  @Post()
  @Roles('super_admin', 'administradora')
  create(@Body() dto: CreateCondominioDto) {
    return this.service.create(dto)
  }

  @Put(':id')
  @Roles('super_admin', 'administradora')
  update(@Param('id') id: string, @Body() dto: UpdateCondominioDto) {
    return this.service.update(id, dto)
  }

  @Delete(':id')
  @Roles('super_admin')
  remove(@Param('id') id: string) {
    return this.service.remove(id)
  }

  @Get(':id/creditos')
  @Roles('super_admin', 'administradora', 'sindico', 'morador')
  getCreditos(@Param('id') id: string) {
    return this.service.getCreditos(id)
  }

  @Get(':id/extrato')
  @Roles('super_admin', 'administradora', 'sindico', 'morador')
  getExtrato(@Param('id') id: string) {
    return this.service.getExtrato(id)
  }
}
