import jwt from "jsonwebtoken";
import { ROLES } from "../enums/roles.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { apiError, apiSuccess } from "../utils/apiResponse.js";
import generateToken from "../utils/generateToken.js";
import { getTokenFromHeader } from "../utils/helper.js";
import BlackList from "../models/BlackList.js";
dotenv.config();
export const register = async (req, res) => {
  const { name, email, password } = req.body;

  const user = await User.findOne({ email });
  if (user) {
    return apiError(res, "User already exists", 400);
  }
  const passwordHash = await bcrypt.hash(password, process.env.SALT);
  const newUser = new User({
    name,
    email,
    password: passwordHash,
    role: ROLES.SUPER_ADMIN,
  });
  await newUser.save();
  const savedUser = {
    id: newUser._id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
  };

  res
    .status(201)
    .json({ message: "User registered successfully", user: savedUser });
};
export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return apiError(res, "Invalid email", 400);
  }

  const passwordHash = await bcrypt.compare(password, user.password);
  if (!passwordHash) {
    return apiError(res, "Invalid password", 400);
  }
  const savedUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return apiSuccess(res, "Login successful", {
    ...savedUser,
    token: generateToken(savedUser),
  });
};

export const logout = async (req, res) => {
  const token = await getTokenFromHeader(req);
  const decoded = jwt.decode(token);
  if (!token) {
    res.status(401);
    throw new Error("Not authorized, no token");
  }
  if (!decoded || !decoded.exp) {
    throw new Error("Invalid Token");
  }
  const expiry = new Date(decoded.exp * 1000);

  await BlackList.create({ token, expiresAt: expiry });
  // Store the token in the blacklist
  // This will prevent the token from being used in future requests
  apiSuccess(res, "Logged out successfully");
};

