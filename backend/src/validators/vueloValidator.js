const ESTADOS_VALIDOS = ['programado', 'en_vuelo', 'aterrizado', 'cancelado'];
const REGEX_NUMERO_VUELO = /^[A-Z]{2}\d{4}$/;
const REGEX_IATA = /^[A-Z]{3}$/;

function toMysqlDatetime(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
         `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function validarVuelo(body) {
  const errores = [];

  const numero_vuelo = typeof body.numero_vuelo === 'string' ? body.numero_vuelo.trim().toUpperCase() : '';
  const aerolinea = typeof body.aerolinea === 'string' ? body.aerolinea.trim() : '';
  const origen = typeof body.origen === 'string' ? body.origen.trim().toUpperCase() : '';
  const destino = typeof body.destino === 'string' ? body.destino.trim().toUpperCase() : '';
  const estado = body.estado ? String(body.estado).trim() : 'programado';

  if (!numero_vuelo || !REGEX_NUMERO_VUELO.test(numero_vuelo)) {
    errores.push('numero_vuelo es obligatorio y debe tener el formato AA1234 (2 letras mayúsculas y 4 dígitos).');
  }

  if (!aerolinea || aerolinea.length > 60) {
    errores.push('aerolinea es obligatoria y no debe superar los 60 caracteres.');
  }

  if (!origen || !REGEX_IATA.test(origen)) {
    errores.push('origen es obligatorio y debe ser un código IATA de 3 letras (ej. UIO).');
  }

  if (!destino || !REGEX_IATA.test(destino)) {
    errores.push('destino es obligatorio y debe ser un código IATA de 3 letras (ej. GYE).');
  }

  if (origen && destino && origen === destino) {
    errores.push('destino debe ser distinto de origen.');
  }

  const fechaSalida = body.fecha_salida ? new Date(body.fecha_salida) : null;
  const fechaLlegada = body.fecha_llegada ? new Date(body.fecha_llegada) : null;

  if (!fechaSalida || Number.isNaN(fechaSalida.getTime())) {
    errores.push('fecha_salida es obligatoria y debe ser una fecha y hora válida.');
  }

  if (!fechaLlegada || Number.isNaN(fechaLlegada.getTime())) {
    errores.push('fecha_llegada es obligatoria y debe ser una fecha y hora válida.');
  }

  if (fechaSalida && fechaLlegada && !Number.isNaN(fechaSalida.getTime()) && !Number.isNaN(fechaLlegada.getTime())) {
    if (fechaLlegada <= fechaSalida) {
      errores.push('fecha_llegada debe ser posterior a fecha_salida.');
    }
  }

  if (!ESTADOS_VALIDOS.includes(estado)) {
    errores.push(`estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}.`);
  }

  const capacidad = Number(body.capacidad);
  if (!Number.isInteger(capacidad) || capacidad <= 0) {
    errores.push('capacidad debe ser un número entero mayor que cero.');
  }

  const precioBase = Number(body.precio_base);
  if (body.precio_base === undefined || body.precio_base === null || body.precio_base === '' || Number.isNaN(precioBase) || precioBase < 0) {
    errores.push('precio_base debe ser un número mayor o igual a cero.');
  }

  if (errores.length > 0) {
    return { valido: false, errores };
  }

  return {
    valido: true,
    datos: {
      numero_vuelo,
      aerolinea,
      origen,
      destino,
      fecha_salida: toMysqlDatetime(fechaSalida),
      fecha_llegada: toMysqlDatetime(fechaLlegada),
      estado,
      capacidad,
      precio_base: Number(precioBase.toFixed(2))
    }
  };
}

module.exports = { validarVuelo, ESTADOS_VALIDOS };
