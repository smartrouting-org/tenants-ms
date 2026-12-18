import { IsString, IsNotEmpty, IsEmail, Length } from 'class-validator';
// import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { RoleType } from 'src/modules/roles/roletype.enum';
import { Role } from '../../roles/entities/role.entity';

export class CreateUserDto {
  @IsString()
  @IsEmail()
  @ApiProperty({ description: 'Email address of the user' })
  readonly email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  readonly password: string;

  @ApiProperty()
  @IsNotEmpty()
  roles: Role[];
}

export class ReadUserDto {
  @IsString()
  @IsEmail()
  @ApiProperty({ description: 'Email address of the user' })
  readonly email: string;

  @ApiProperty()
  @IsNotEmpty()
  roles: RoleType[];
}

export class UpdateUserDto extends PartialType(CreateUserDto) {}
