import { Router } from "express";
import { login, logout, register } from "../controllers/authController.js";
import { loginSchema, registerSchema } from "../validators/authValidators.js";
import { validate } from "../middlewares/validate.js";
import { protect } from "../middlewares/protect.js";

const authRouter = Router();

authRouter.post("/register", validate(registerSchema), register);
authRouter.post("/login", validate(loginSchema), login);
authRouter.post("/logout", protect,logout);
export default authRouter;
