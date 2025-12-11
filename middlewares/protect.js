import jwt from "jsonwebtoken";
import User from "../models/User.js";
import BlackList from "../models/BlackList.js";
import { apiError } from "../utils/apiResponse.js";


export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const blacklisted = await BlackList.findOne({ token });
    if (blacklisted) {
      return res.status(401).json({ message: "Token is blacklisted" });
    }

      req.user = await User.findById(decoded.id).select("-password"); 
      return next();
    } catch (error) {
      apiError(res, "Not authorized, token failed", 401);
    }
  }

  if (!token) {
     apiError(res, "Not authorized, token failed", 401);
  }
};
