import { IsString, IsNotEmpty, IsEmail } from 'class-validator'
// import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger'
import { RoleType } from '../../roles/roletype.enum'
import { Exclude, Expose } from 'class-transformer'
@Exclude()
export class ReadUserDto {
  @IsString()
  @ApiProperty()
  @Expose()
  readonly firstname: string

  @IsString()
  @ApiProperty()
  @Expose()
  readonly lastname: string

  @ApiProperty({ description: 'Email address of the user' })
  @IsString()
  @IsEmail()
  @Expose()
  readonly email: string

  @ApiProperty()
  @IsNotEmpty()
  roles: RoleType[]
}
