import { IsEmail, IsOptional, IsString, Length } from 'class-validator'

export class UpdateAdministradoraDto {
  @IsOptional()
  @IsString()
  @Length(2, 150)
  nome?: string

  @IsOptional()
  @IsString()
  @Length(11, 18)
  cnpj?: string

  @IsOptional()
  @IsEmail()
  email?: string

  @IsOptional()
  @IsString()
  telefone?: string
}
