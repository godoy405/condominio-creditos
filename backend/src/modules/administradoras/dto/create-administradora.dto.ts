import { IsEmail, IsOptional, IsString, Length } from 'class-validator'

export class CreateAdministradoraDto {
  @IsString()
  @Length(2, 150)
  nome: string

  @IsString()
  @Length(11, 18)
  cnpj: string

  @IsEmail()
  email: string

  @IsOptional()
  @IsString()
  telefone?: string
}
