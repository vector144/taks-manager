import Joi from "joi";

export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(200).required(),
  password: Joi.string().required().min(4).max(8),
  email: Joi.string().email().required(),
});
export const loginSchema = Joi.object({
  password: Joi.string().required().min(4).max(8),
  email: Joi.string().email().required(),
});
