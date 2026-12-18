import { IsString, IsEmail, IsOptional, IsArray } from 'class-validator'
// import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger'

export class CreateUserDto {
  @IsString()
  @ApiProperty()
  readonly firstname: string

  @IsString()
  @ApiProperty()
  readonly lastname: string

  @IsString()
  @IsEmail()
  @ApiProperty({ description: 'Email address of the user' })
  readonly email: string

  @IsString()
  @ApiProperty()
  readonly password: string

  @ApiProperty({ type: [String], required: false, example: ['STAFF'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  roles?: string[]
}
