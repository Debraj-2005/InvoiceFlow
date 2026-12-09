/**
 * Helper to create an operational error with HTTP status and PRD error code.
 */
function createError(statusCode, code, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

/**
 * Sends a consistent JSON error for unmatched API routes.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: 'Route not found',
  });
}

/**
 * Central Express error handler returning the standard PRD Section 17.4 error shape.
 */
function errorHandler(err, req, res, _next) {
  let status = err.statusCode || 500;
  let code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
  let message =
    status === 500 ? 'Something went wrong on the server' : err.message || 'Request failed';

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = 'Invalid input data';
  } else if (err.code === 11000) {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = 'A record with that value already exists';
  }

  if (status === 500) {
    console.error('Unhandled server error:', err.message);
  }

  res.status(status).json({
    success: false,
    code,
    message,
  });
}

module.exports = {
  createError,
  notFoundHandler,
  errorHandler,
};
