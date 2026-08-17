import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'

import { AuthModule } from './modules/auth/auth.module'
import { AdministradorasModule } from './modules/administradoras/administradoras.module'
import { CondominiosModule } from './modules/condominios/condominios.module'
import { DashboardModule } from './modules/dashboard/dashboard.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DATABASE_HOST', 'localhost'),
        port: config.get<number>('DATABASE_PORT', 5432),
        username: config.get<string>('DATABASE_USER', 'condominio'),
        password: config.get<string>('DATABASE_PASSWORD', 'condominio'),
        database: config.get<string>('DATABASE_NAME', 'condominio'),
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),
    AuthModule,
    AdministradorasModule,
    CondominiosModule,
    DashboardModule,
  ],
})
export class AppModule {}
