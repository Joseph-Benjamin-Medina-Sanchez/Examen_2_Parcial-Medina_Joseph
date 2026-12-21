function notFoundHandler(req, res) {
  res.status(404).json({
    error: true,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
}

function errorHandler(err, req, res, next) {
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      error: true,
      message: 'Ya existe un vuelo registrado con ese numero_vuelo.'
    });
  }

  const statusCode = err.statusCode || 500;
  const response = {
    error: true,
    message: statusCode === 500 ? 'Error interno del servidor.' : err.message
  };

  if (err.details) {
    response.details = err.details;
  }

  if (statusCode === 500) {
    console.error('[Error]', err);
  }

  res.status(statusCode).json(response);
}

module.exports = { notFoundHandler, errorHandler };
