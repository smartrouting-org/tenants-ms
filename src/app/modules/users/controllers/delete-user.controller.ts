import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common'
import { JoiValidationPipe } from '../../../shared/joi.validation.pipe'
import { CreateUserDto, ReadUserDto } from '../dtos'
import { createUserSchema } from '../validators/createUserSchema.validator'
import { DeleteUserUseCase } from '../use-cases/delete-user.use-case'

@Controller('users')
export class DeleteUserController {
  constructor(private readonly useCase: DeleteUserUseCase) {}
  @Delete(':userId')
  async deleteUser(@Param('userId') id: number) {
    await this.useCase.execute(id)
  }
}
