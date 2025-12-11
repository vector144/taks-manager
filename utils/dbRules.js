// src/validators/dbRules.js
import mongoose from "mongoose";

export const existsIn = (Model, field = "_id") => {
  return async (value, helpers) => {
    // skip when not provided
    if (value === undefined || value === null) return value;

    if (field === "_id" && !mongoose.isValidObjectId(value)) {
      return helpers.error("any.custom", { message: "Invalid id format" });
    }

    const found = await Model.exists({ [field]: value });
    if (!found) {
      return helpers.error("any.custom", { message: `${Model.modelName} not found` });
    }
    return value;
  };
};
