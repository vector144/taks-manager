// src/middlewares/validate.js
import { apiError } from "../utils/apiResponse.js";

/**
 * validate(schemaOrMap, target = "body")
 *
 * - schemaOrMap can be:
 *    1) a Joi schema (applies to `target`, default "body")
 *    2) an object of schemas: { body: JoiSchema, query: JoiSchema, params: JoiSchema, headers: JoiSchema }
 *
 * Usage:
 *   router.post("/", validate(createSchema), controller);
 *   router.put("/", validate(updateSchema, "body"), controller);
 *   router.post("/bulk", validate({ body: bodySchema, query: querySchema }), controller);
 */
export const validate = (schemaOrMap, target = "body") => {
  return async (req, res, next) => {
    try {
      // If a single Joi schema was provided, validate single target (default: body)
      if (schemaOrMap && typeof schemaOrMap.validateAsync === "function") {
        const validated = await schemaOrMap.validateAsync(req[target] ?? {}, {
          abortEarly: false,
          stripUnknown: true,
        });
        req[target] = validated;
        return next();
      }

      // Otherwise expect an object map like { body, query, params, headers }
      if (schemaOrMap && typeof schemaOrMap === "object") {
        const targets = ["body", "query", "params", "headers"];
        const errors = [];

        for (const t of targets) {
          const schema = schemaOrMap[t];
          if (!schema) continue;
          try {
            const validated = await schema.validateAsync(req[t] ?? {}, {
              abortEarly: false,
              stripUnknown: true,
            });
            req[t] = validated;
          } catch (err) {
            if (err && err.isJoi && Array.isArray(err.details)) {
              for (const d of err.details) errors.push(d.message);
            } else {
              errors.push(err.message || `Validation failed for ${t}`);
            }
          }
        }

        if (errors.length) {
          return apiError(res, "Validation failed", 400, errors);
        }

        return next();
      }

      // If schemaOrMap missing or invalid, skip validation
      return next();
    } catch (err) {
      // Joi validation error (fallback)
      if (err && err.isJoi && Array.isArray(err.details)) {
        const details = err.details.map((d) => d.message);
        return apiError(res, "Validation failed", 400, details);
      }

      // Unexpected error
      console.error("Validation middleware error:", err);
      return apiError(res, "Validation error", 400, [err.message ?? "Invalid input"]);
    }
  };
};
