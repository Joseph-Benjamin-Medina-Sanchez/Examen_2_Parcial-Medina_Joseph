const pool = require('../config/db');

async function findAll({ origen, destino, estado, fecha_inicio, fecha_fin, orden = 'ASC', page = 1, limit = 10 }) {
  const conditions = [];
  const params = [];

  if (origen) {
    conditions.push('origen = ?');
    params.push(origen.trim().toUpperCase());
  }
  if (destino) {
    conditions.push('destino = ?');
    params.push(destino.trim().toUpperCase());
  }
  if (estado) {
    conditions.push('estado = ?');
    params.push(estado.trim());
  }
  if (fecha_inicio) {
    conditions.push('fecha_salida >= ?');
    params.push(`${fecha_inicio} 00:00:00`);
  }
  if (fecha_fin) {
    conditions.push('fecha_salida <= ?');
    params.push(`${fecha_fin} 23:59:59`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sortDir = String(orden).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  const safeLimit = Math.max(1, Math.min(100, Number(limit) || 10));
  const safePage = Math.max(1, Number(page) || 1);
  const offset = (safePage - 1) * safeLimit;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM vuelos ${whereClause}`,
    params
  );
  const total = countRows[0].total;

  const [rows] = await pool.query(
    `SELECT id, numero_vuelo, aerolinea, origen, destino, fecha_salida, fecha_llegada, estado, capacidad, precio_base, creado_en
     FROM vuelos
     ${whereClause}
     ORDER BY fecha_salida ${sortDir}
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  return {
    vuelos: rows,
    paginacion: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit))
    }
  };
}

async function findById(id) {
  const [rows] = await pool.query(
    `SELECT id, numero_vuelo, aerolinea, origen, destino, fecha_salida, fecha_llegada, estado, capacidad, precio_base, creado_en
     FROM vuelos WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function findByNumeroVuelo(numeroVuelo, excludeId = null) {
  let sql = 'SELECT id FROM vuelos WHERE numero_vuelo = ?';
  const params = [numeroVuelo];
  if (excludeId !== null) {
    sql += ' AND id <> ?';
    params.push(excludeId);
  }
  const [rows] = await pool.query(sql, params);
  return rows[0] || null;
}

async function create(datos) {
  const [result] = await pool.query(
    `INSERT INTO vuelos (numero_vuelo, aerolinea, origen, destino, fecha_salida, fecha_llegada, estado, capacidad, precio_base)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      datos.numero_vuelo,
      datos.aerolinea,
      datos.origen,
      datos.destino,
      datos.fecha_salida,
      datos.fecha_llegada,
      datos.estado,
      datos.capacidad,
      datos.precio_base
    ]
  );
  return findById(result.insertId);
}

async function update(id, datos) {
  await pool.query(
    `UPDATE vuelos
     SET numero_vuelo = ?, aerolinea = ?, origen = ?, destino = ?, fecha_salida = ?, fecha_llegada = ?, estado = ?, capacidad = ?, precio_base = ?
     WHERE id = ?`,
    [
      datos.numero_vuelo,
      datos.aerolinea,
      datos.origen,
      datos.destino,
      datos.fecha_salida,
      datos.fecha_llegada,
      datos.estado,
      datos.capacidad,
      datos.precio_base,
      id
    ]
  );
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM vuelos WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function getEstadisticas() {
  const [resumenRows] = await pool.query(`
    SELECT
      COUNT(*) AS total_vuelos,
      SUM(CASE WHEN estado = 'programado' THEN 1 ELSE 0 END) AS programados,
      SUM(CASE WHEN estado = 'en_vuelo' THEN 1 ELSE 0 END) AS en_vuelo,
      SUM(CASE WHEN estado = 'aterrizado' THEN 1 ELSE 0 END) AS aterrizados,
      SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) AS cancelados,
      COALESCE(ROUND(AVG(precio_base), 2), 0) AS precio_promedio,
      COALESCE(SUM(capacidad), 0) AS capacidad_total
    FROM vuelos
  `);

  const row = resumenRows[0];
  return {
    total_vuelos: Number(row.total_vuelos),
    por_estado: {
      programado: Number(row.programados),
      en_vuelo: Number(row.en_vuelo),
      aterrizado: Number(row.aterrizados),
      cancelado: Number(row.cancelados)
    },
    precio_promedio: Number(row.precio_promedio),
    capacidad_total: Number(row.capacidad_total)
  };
}

module.exports = {
  findAll,
  findById,
  findByNumeroVuelo,
  create,
  update,
  remove,
  getEstadisticas
};
