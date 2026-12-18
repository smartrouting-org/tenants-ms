import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common'
import { JoiValidationPipe } from '../../../shared/joi.validation.pipe'
import { CreateUserDto, ReadUserDto } from '../dtos'
import { createUserSchema } from '../validators/createUserSchema.validator'
import { CreateUserUseCase } from '../use-cases/create-user.use-case'

@Controller('users')
export class CreateUserController {
  constructor(private readonly useCase: CreateUserUseCase) {}
  @Post()
  create(@Body(new JoiValidationPipe(createUserSchema)) createUserDto: CreateUserDto): Promise<ReadUserDto> {
    return this.useCase.execute(createUserDto)
  }
}
