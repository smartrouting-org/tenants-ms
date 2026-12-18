import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common'
import { JoiValidationPipe } from '../../../shared/joi.validation.pipe'
import { CreateUserDto, ReadUserDto } from '../dtos'
import { createUserSchema } from '../validators/createUserSchema.validator'
import { SetRoleToUserUseCase } from '../use-cases/set-role-to-user.use-case'

@Controller('users')
export class SetRoleToUserController {
  constructor(private readonly useCase: SetRoleToUserUseCase) {}
  @Post('setRole/:userId/:roleId')
  async setRoleToUser(@Param('userId') userId: number, @Param('roleId') roleId: number) {
    return this.useCase.execute(userId, roleId)
  }
}
