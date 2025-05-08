import { ZodError } from "zod";

// For req.body
export const validateBody = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (err) {
    handleZodError(err, res);
  }
};

// For req.params
export const validateParams = (schema) => (req, res, next) => {
  try {
    req.params = schema.parse(req.params);
    next();
  } catch (err) {
    handleZodError(err, res);
  }
};

// For req.query
export const validateQuery = (schema) => (req, res, next) => {
  try {
    req.query = schema.parse(req.query);
    next();
  } catch (err) {
    handleZodError(err, res);
  }
};

// For req.headers
export const validateHeaders = (schema) => (req, res, next) => {
  try {
    req.headers = schema.parse(req.headers);
    next();
  } catch (err) {
    handleZodError(err, res);
  }
}

// For req.cookies
export const validateCookies = (schema) => (req, res, next) => {
  try {
    req.cookies = schema.parse(req.cookies);
    next();
  } catch (err) {
    handleZodError(err, res);
  }
}

const handleZodError = (err, res) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed, Please check the fields and try again",
      errors: err.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
  }
  return res.status(500).json({ success: false, message: "Internal server error" });
};
