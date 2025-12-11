import 'module-alias/register.js';
import "express-async-errors";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import authRouter from "./routes/authRoute.js";
import projectRoute from "./routes/projectRoute.js";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(errorHandler);

app.use("/api/auth", authRouter);
app.use("/api/project", projectRoute);
connectDB();
app.get("/", (req, res) => {
  res.send("Task Manager API is running");
});
app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
