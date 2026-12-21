CREATE DATABASE IF NOT EXISTS vuelos_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vuelos_db;

CREATE TABLE IF NOT EXISTS vuelos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero_vuelo VARCHAR(6) NOT NULL UNIQUE,
  aerolinea VARCHAR(60) NOT NULL,
  origen CHAR(3) NOT NULL,
  destino CHAR(3) NOT NULL,
  fecha_salida DATETIME NOT NULL,
  fecha_llegada DATETIME NOT NULL,
  estado ENUM('programado', 'en_vuelo', 'aterrizado', 'cancelado') NOT NULL DEFAULT 'programado',
  capacidad INT NOT NULL,
  precio_base DECIMAL(10, 2) NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_capacidad CHECK (capacidad > 0),
  CONSTRAINT chk_precio_base CHECK (precio_base >= 0),
  CONSTRAINT chk_origen_destino CHECK (origen <> destino),
  CONSTRAINT chk_fechas CHECK (fecha_llegada > fecha_salida)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO vuelos (numero_vuelo, aerolinea, origen, destino, fecha_salida, fecha_llegada, estado, capacidad, precio_base)
VALUES
  ('AR1001', 'Aerolinea-ESPE', 'UIO', 'GYE', '2026-12-22 06:30:00', '2026-12-22 07:25:00', 'programado', 120, 89.50),
  ('AR1002', 'Aerolinea-Quito', 'GYE', 'UIO', '2026-12-22 08:15:00', '2026-12-22 09:10:00', 'en_vuelo', 120, 92.00),
  ('EC2045', 'Avianca', 'UIO', 'CUE', '2026-12-22 10:00:00', '2026-12-22 10:55:00', 'aterrizado', 90, 75.00),
  ('EC2046', 'Malasia', 'CUE', 'UIO', '2026-12-22 12:30:00', '2026-12-22 13:25:00', 'programado', 90, 78.50),
  ('LA3104', 'Avianca', 'GYE', 'GPS', '2026-12-23 07:00:00', '2026-12-23 08:50:00', 'programado', 150, 210.00),
  ('LA3105', 'Areolinea-Poli', 'GPS', 'GYE', '2026-12-23 11:20:00', '2026-12-23 13:10:00', 'programado', 150, 215.00),
  ('AV4510', 'Areoline-costa', 'UIO', 'MEC', '2026-12-21 15:00:00', '2026-12-21 15:50:00', 'aterrizado', 100, 68.00),
  ('AV4511', 'Avianca', 'MEC', 'UIO', '2026-12-21 17:10:00', '2026-12-21 18:00:00', 'cancelado', 100, 68.00),
  ('PA5022', 'Pacífico Air', 'GYE', 'LOX', '2026-12-24 09:00:00', '2026-12-24 09:45:00', 'programado', 70, 64.99),
  ('PA5023', 'Pacífico Air', 'LOX', 'GYE', '2026-12-24 11:00:00', '2026-12-24 11:45:00', 'programado', 70, 64.99);
