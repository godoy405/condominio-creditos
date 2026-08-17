import { Controller, Get, Param, UseGuards } from '@nestjs/common'

import { DashboardService } from './dashboard.service'
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard'
import { RolesGuard } from '../../common/guards/roles.guard'
import { Roles } from '../../common/decorators/roles.decorator'

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get('super-admin')
  @Roles('super_admin')
  getSuperAdmin() {
    return this.service.getSuperAdmin()
  }

  @Get('condominios/:id')
  @Roles('super_admin', 'administradora', 'sindico', 'morador')
  getCondominio(@Param('id') id: string) {
    return this.service.getCondominio(id)
  }

  @Get('moradores/:id')
  @Roles('super_admin', 'administradora', 'sindico', 'morador')
  getMorador(@Param('id') id: string) {
    return this.service.getMorador(id)
  }
}
