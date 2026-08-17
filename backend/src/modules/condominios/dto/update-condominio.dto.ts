import { IsNumber, IsOptional, IsString, IsUUID, Length, Max, Min } from 'class-validator'

export class UpdateCondominioDto {
  @IsOptional()
  @IsString()
  @Length(2, 150)
  nome?: string

  @IsOptional()
  @IsString()
  cnpj?: string

  @IsOptional()
  @IsString()
  endereco?: string

  @IsOptional()
  @IsUUID()
  sindicoId?: string

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  percentualCondominio?: number
}
