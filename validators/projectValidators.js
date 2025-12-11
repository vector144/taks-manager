import Joi from "joi";
import Project from "../models/Project.js";
import { existsIn } from "../utils/dbRules.js";

export const saveProjectSchema = Joi.object({
  name: Joi.string().min(2).max(200).required(),
  id: Joi.string().optional(),
  description: Joi.string().min(2).max(512).required(),
});
