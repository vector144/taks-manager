import { Router } from "express";
import { protect } from "../middlewares/protect.js";
import { saveProject } from "../controllers/projectController.js";
import { saveProjectSchema } from "../validators/projectValidators.js";
import { validate } from "../middlewares/validate.js";

const projectRoute = Router();


projectRoute.post('/save',protect,validate(saveProjectSchema),saveProject);
export default projectRoute;


