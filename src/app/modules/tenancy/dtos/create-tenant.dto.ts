import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsNotEmpty, IsPort, IsString, Matches, MaxLength, MinLength } from 'class-validator'

export class CreateTenantDto {
  @IsString({ message: 'name debe ser texto' })
  @Matches(/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/, { message: 'name debe ser un identificador válido de hasta 63 caracteres' })
  @ApiProperty()
  readonly name: string

  @IsEmail({}, { message: 'email debe ser una dirección de correo válida' })
  @MaxLength(60, { message: 'email no puede superar 60 caracteres' })
  @ApiProperty()
  readonly email: string

  @IsString({ message: 'password debe ser texto' })
  @MinLength(8, { message: 'password debe tener al menos 8 caracteres' })
  @ApiProperty()
  readonly password: string

  @IsString({ message: 'dbHost debe ser texto' })
  @IsNotEmpty({ message: 'dbHost es obligatorio' })
  @ApiProperty()
  readonly dbHost: string

  @IsString({ message: 'dbName debe ser texto' })
  @Matches(/^tenant_[a-zA-Z0-9_]{1,56}$/, { message: 'dbName debe comenzar con tenant_ y ser un identificador MySQL válido' })
  @ApiProperty()
  readonly dbName: string

  @IsString({ message: 'dbUser debe ser texto' })
  @Matches(/^[a-zA-Z0-9_]{1,32}$/, { message: 'dbUser debe contener entre 1 y 32 letras, números o guiones bajos' })
  @ApiProperty()
  readonly dbUser: string

  @IsString({ message: 'dbPassword debe ser texto' })
  @IsNotEmpty({ message: 'dbPassword es obligatorio' })
  @ApiProperty()
  readonly dbPassword: string

  @IsPort({ message: 'dbPort debe ser un puerto válido entre 1 y 65535' })
  @ApiProperty()
  readonly dbPort: string
}
