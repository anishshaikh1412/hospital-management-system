/**
 * Middleware to handle 404 errors
 */
const notFound = (req, res, next) => {
  const error = new Error(`Request APINot Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export default notFound;
