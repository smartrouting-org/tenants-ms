import * as Joi from 'joi'

export const createUserSchema = Joi.object({
  roles: Joi.array().items(Joi.string()).default(['GENERAL']),
}).unknown()
