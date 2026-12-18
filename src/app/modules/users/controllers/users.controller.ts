import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common'
import { JoiValidationPipe } from '../../../shared/joi.validation.pipe'
import { CreateUserDto, ReadUserDto } from '../dtos'
import { UsersService } from '../services/users.service'
import { createUserSchema } from '../validators/createUserSchema.validator'

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}
  // @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.usersService.findAll()
  }
  @Post()
  create(@Body(new JoiValidationPipe(createUserSchema)) createUserDto: CreateUserDto): Promise<ReadUserDto> {
    return this.usersService.create(createUserDto)
  }
  @Delete(':userId')
  async deleteUser(@Param('userId') id: number) {
    await this.usersService.delete(id)
  }
  @Post('setRole/:userId/:roleId')
  async setRoleToUser(@Param('userId') userId: number, @Param('roleId') roleId: number) {
    return this.usersService.setRoleToUser(userId, roleId)
  }
}
