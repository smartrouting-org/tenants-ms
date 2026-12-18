import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common'
import { JoiValidationPipe } from '../../../shared/joi.validation.pipe'
import { CreateUserDto, ReadUserDto } from '../dtos'
import { createUserSchema } from '../validators/createUserSchema.validator'
import { ListUsersUseCase } from '../use-cases/list-users.use-case'

@Controller('users')
export class ListUsersController {
  constructor(private readonly useCase: ListUsersUseCase) {}
  @Get()
  findAll() {
    return this.useCase.execute()
  }
}
