const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status =
    err.status ||
    err.statusCode ||
    (err.name === "MulterError" ? (err.code === "LIMIT_FILE_SIZE" ? 413 : 400) : 500);
  console.error(err);
  res.status(status).json({
    message: status === 500 ? "An unexpected server error occurred" : err.message,
    ...(process.env.NODE_ENV === "test" && err.errors ? { errors: err.errors } : {})
  });
};

module.exports = errorHandler;
