const logger = require('../utils/logger');

const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // Log error details
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    user: req.user?.id || 'anonymous',
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    message = 'Resource not found';
    statusCode = 404;
  }

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    message = err.errors.map(error => error.message).join(', ');
    statusCode = 400;
  }

  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0]?.path;
    message = `${field} already exists`;
    statusCode = 409;
  }

  // Sequelize foreign key constraint error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    message = 'Invalid reference to related resource';
    statusCode = 400;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    message = 'Invalid token';
    statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    message = 'Token expired';
    statusCode = 401;
  }

  // Multer errors (file upload)
  if (err.code === 'LIMIT_FILE_SIZE') {
    message = 'File too large';
    statusCode = 413;
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    message = 'Too many files';
    statusCode = 413;
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    message = 'Unexpected file field';
    statusCode = 400;
  }

  // Razorpay errors
  if (err.error && err.error.code) {
    switch (err.error.code) {
      case 'BAD_REQUEST_ERROR':
        message = 'Invalid payment request';
        statusCode = 400;
        break;
      case 'GATEWAY_ERROR':
        message = 'Payment gateway error';
        statusCode = 502;
        break;
      case 'SERVER_ERROR':
        message = 'Payment service unavailable';
        statusCode = 503;
        break;
      default:
        message = 'Payment processing failed';
        statusCode = 400;
    }
  }

  // Rate limiting error
  if (err.status === 429) {
    message = 'Too many requests, please try again later';
    statusCode = 429;
  }

  const response = {
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      error: err,
    }),
  };

  // Add request ID for tracking
  if (req.id) {
    response.requestId = req.id;
  }

  // Different error responses based on content type
  if (req.accepts('json')) {
    res.status(statusCode).json(response);
  } else {
    res.status(statusCode).send(message);
  }
};

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const validationErrorHandler = (errors) => {
  const formattedErrors = errors.array().map(error => ({
    field: error.param,
    message: error.msg,
    value: error.value,
  }));

  return {
    success: false,
    message: 'Validation failed',
    errors: formattedErrors,
  };
};

module.exports = {
  notFound,
  errorHandler,
  asyncHandler,
  validationErrorHandler,
};