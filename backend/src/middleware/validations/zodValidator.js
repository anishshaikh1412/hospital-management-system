import { ZodError } from "zod";

/**
 * Default Validation Options
 */
const defaultOptions = {
  errorMessage: "Validation failed, please check the fields and try again",
  optional: false,
  transform: undefined,
};

/**
 * Centralized Error Handling
 */
const handleZodError = (err, res, customMessage) => {
  if (err instanceof ZodError) {
    console.warn("Validation Error:", JSON.stringify(err.issues, undefined, 2));

    return res.status(400).json({
      success: false,
      message: customMessage || "Validation failed",
      errors: err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
        code: issue.code,
      })),
      timestamp: new Date().toISOString(),
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
    timestamp: new Date().toISOString(),
    error: err.message,
  });
};

/**
 * Validation Logic for Each Source
 */
const executeValidation = (key, schema, data, options) => {
  const { transform, optional } = options;

  if (optional && (data === undefined || data === null)) {
    return data;
  }

  const result = schema.safeParse(data);

  if (!result.success) {
    throw result.error;
  }

  return transform ? transform(result.data) : result.data;
};

/**
 * Generic Validator Factory
 */
const createValidator = (key, schema, options = {}) => {
  const opts = { ...defaultOptions, ...options };

  return (req, res, next) => {
    try {
      req[key] = executeValidation(key, schema, req[key], opts);
      next();
    } catch (err) {
      handleZodError(err, res, opts.errorMessage);
    }
  };
};

/**
 * Body Validator
 */
export const validateBody = (schema, options) =>
  createValidator("body", schema, options);

/**
 * Params Validator
 */
export const validateParams = (schema, options) =>
  createValidator("params", schema, options);

/**
 * Query Validator
 */
export const validateQuery = (schema, options) =>
  createValidator("query", schema, options);

/**
 * Headers Validator
 */
export const validateHeaders = (schema, options) =>
  createValidator("headers", schema, options);

/**
 * Cookies Validator
 */
export const validateCookies = (schema, options) =>
  createValidator("cookies", schema, options);

/**
 * Multi Validator - Handles Multiple Sources (body, params, query, etc.)
 */
export const validateMulti = (schemas, options = {}) => {
  const opts = { ...defaultOptions, ...options };

  return (req, res, next) => {
    try {
      for (const [key, schema] of Object.entries(schemas)) {
        if (!schema) continue;
        // eslint-disable-next-line security/detect-object-injection
        req[key] = executeValidation(key, schema, req[key], opts);
      }
      next();
    } catch (err) {
      handleZodError(err, res, opts.errorMessage);
    }
  };
};
