const sendError = (res, status, message, error) => {
  res.status(status).json({
    success: false,
    message: message || "An error occurred",
    error: error?.errors || error?.message || error || "Unknown error",
  });
};

const sendSuccess = (res, status, message, data) => {
  res.status(status).json({
    success: true,
    message: message || "Request successful",
    data,
  });
};

export { sendError, sendSuccess };
