import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common'
import * as Joi from 'joi'
@Injectable()
export class JoiValidationPipe implements PipeTransform {
  constructor(private readonly schema: Joi.Schema) {}
  transform(data: any, _metadata: ArgumentMetadata) {
    const { error, value } = this.schema.validate(data)
    if (error) {
      const message = error.message
      throw new BadRequestException(message || 'Validation failed')
    }
    return value
  }
}
