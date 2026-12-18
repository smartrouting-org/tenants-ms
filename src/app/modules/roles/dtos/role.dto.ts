import { IsNotEmpty, IsNumber, IsString, MaxLength } from 'class-validator'
import { ApiProperty, PartialType } from '@nestjs/swagger'
import { Expose, Exclude } from 'class-transformer'

export class CreateRoleDto {
  @IsString()
  @ApiProperty({ description: 'Name of the role', required: true })
  @IsNotEmpty()
  @MaxLength(50, { message: 'This name is not valid' })
  @Expose()
  readonly name: string

  @IsString()
  @ApiProperty()
  @MaxLength(100, { message: 'This description is not valid' })
  @Expose()
  readonly description: string
}
@Exclude()
export class ReadRoleDto extends PartialType(CreateRoleDto) {
  @Expose({ name: 'identificador' })
  @IsNumber()
  readonly id: number
}
export class UpdateRoleDto extends PartialType(CreateRoleDto) {}
