// response.js
const isProd = process.env.NODE_ENV === "production";

const toPlainError = (err) => {
  if (!err) return { code: "UNKNOWN_ERROR", details: "Unknown error" };

  if (err.name === "ValidationError" && err.errors) {
    const fieldErrors = Object.entries(err.errors).map(([field, e]) => ({
      field,
      message: e.message,
      kind: e.kind,
    }));
    return { code: "VALIDATION_ERROR", details: fieldErrors };
  }

  if (err.name === "CastError") {
    return { code: "CAST_ERROR", details: `${err.path} is invalid` };
  }

  if (err.code === 11000) {
    return {
      code: "DUPLICATE_KEY",
      details: {
        keyValue: err.keyValue,
        index: err.message?.match(/index:\s([^\s]+)/)?.[1],
      },
    };
  }

  if (err.type === "entity.parse.failed") {
    return { code: "BAD_JSON", details: err.message };
  }

  if (typeof err === "object" && !err.stack && (err.code || err.details)) {
    return err;
  }

  // Default
  return {
    code: err.code || err.name || "ERROR",
    details: err.message || String(err),
  };
};

export const sendError = (res, status = 500, message, error) => {
  const normalized = toPlainError(error);
  if (normalized.code === "UNKNOWN_ERROR") {
    console.error("Unknown error occurred:", normalized.details);
  } else {
    console.error("Error occurred:", normalized);
  }
  return res.status(status).json({
    success: false,
    message: message || "An error occurred",
    error: normalized,
    ...(isProd ? {} : { debug: { stack: error?.stack } }),
  });
};

export const sendSuccess = (res, status = 200, message, data, meta) => {
  return res.status(status).json({
    success: true,
    message: message || "Request successful",
    data: data ?? null,
    ...(meta ? { meta } : {}),
  });
};
