import { IsEmail, IsNotEmpty, IsString } from 'class-validator'
import { Exclude, Expose } from 'class-transformer'
import { ApiProperty } from '@nestjs/swagger'

export class ReadTenantDto {
  @Exclude({ toPlainOnly: true })
  readonly password: string
  // @IsNumber()
  // @Expose()
  // readonly id: number;

  @IsString()
  @IsNotEmpty()
  @Expose()
  @ApiProperty()
  readonly name: string

  @IsString()
  @Expose()
  @ApiProperty({ description: 'host de la base de datos' })
  readonly dbHost: string

  @IsString()
  @Expose()
  @ApiProperty()
  readonly dbName: string

  @IsString()
  @Expose()
  @ApiProperty()
  readonly dbUser: string

  @IsString()
  @Expose()
  @ApiProperty({ description: 'puerto de la base de datos' })
  readonly dbPort: string

  @Exclude({ toPlainOnly: true })
  @IsString()
  @ApiProperty()
  readonly dbPassword: string

  @Expose()
  @IsEmail()
  @IsString()
  @ApiProperty()
  readonly email: string
}
