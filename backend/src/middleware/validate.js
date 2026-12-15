import { AppError } from "../utils/AppError.js";

// Validates body, query and params against a zod schema object, e.g.
//   validate({ body: createProductSchema, query: listQuerySchema })
// Cleaned values are stored on req.valid (Express 5 makes req.query read-only).
export function validate(schemas) {
  return (req, res, next) => {
    req.valid = {};

    for (const part of ["params", "query", "body"]) {
      if (!schemas[part]) continue;

      const result = schemas[part].safeParse(req[part]);
      if (!result.success) {
        const details = result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        }));
        throw AppError.badRequest("Validation failed", details);
      }
      req.valid[part] = result.data;
    }
    next();
  };
}
