const vueloModel = require('../models/vueloModel');
const { validarVuelo } = require('../validators/vueloValidator');
const { AppError } = require('../utils/errors');

async function listarVuelos(req, res, next) {
  try {
    const { origen, destino, estado, fecha_inicio, fecha_fin, orden, page, limit } = req.query;
    const resultado = await vueloModel.findAll({
      origen,
      destino,
      estado,
      fecha_inicio,
      fecha_fin,
      orden,
      page,
      limit
    });
    res.json(resultado);
  } catch (err) {
    next(err);
  }
}

async function obtenerVuelo(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('El parámetro id debe ser un entero positivo.', 400);
    }

    const vuelo = await vueloModel.findById(id);
    if (!vuelo) {
      throw new AppError(`No se encontró ningún vuelo con id ${id}.`, 404);
    }

    res.json({ vuelo });
  } catch (err) {
    next(err);
  }
}

async function crearVuelo(req, res, next) {
  try {
    const validacion = validarVuelo(req.body);
    if (!validacion.valido) {
      throw new AppError('Datos de vuelo inválidos.', 400, validacion.errores);
    }

    const existente = await vueloModel.findByNumeroVuelo(validacion.datos.numero_vuelo);
    if (existente) {
      throw new AppError(
        `Ya existe un vuelo con el número ${validacion.datos.numero_vuelo}.`,
        409
      );
    }

    const nuevoVuelo = await vueloModel.create(validacion.datos);
    res.status(201).json({
      message: 'Vuelo registrado correctamente.',
      vuelo: nuevoVuelo
    });
  } catch (err) {
    next(err);
  }
}

async function actualizarVuelo(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('El parámetro id debe ser un entero positivo.', 400);
    }

    const vueloActual = await vueloModel.findById(id);
    if (!vueloActual) {
      throw new AppError(`No se encontró ningún vuelo con id ${id}.`, 404);
    }

    const validacion = validarVuelo(req.body);
    if (!validacion.valido) {
      throw new AppError('Datos de vuelo inválidos.', 400, validacion.errores);
    }

    const duplicado = await vueloModel.findByNumeroVuelo(validacion.datos.numero_vuelo, id);
    if (duplicado) {
      throw new AppError(
        `Ya existe otro vuelo con el número ${validacion.datos.numero_vuelo}.`,
        409
      );
    }

    const vueloActualizado = await vueloModel.update(id, validacion.datos);
    res.json({
      message: 'Vuelo actualizado correctamente.',
      vuelo: vueloActualizado
    });
  } catch (err) {
    next(err);
  }
}

async function eliminarVuelo(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('El parámetro id debe ser un entero positivo.', 400);
    }

    const eliminado = await vueloModel.remove(id);
    if (!eliminado) {
      throw new AppError(`No se encontró ningún vuelo con id ${id}.`, 404);
    }

    res.json({ message: 'Vuelo eliminado correctamente.' });
  } catch (err) {
    next(err);
  }
}

async function obtenerEstadisticas(req, res, next) {
  try {
    const estadisticas = await vueloModel.getEstadisticas();
    res.json(estadisticas);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listarVuelos,
  obtenerVuelo,
  crearVuelo,
  actualizarVuelo,
  eliminarVuelo,
  obtenerEstadisticas
};
