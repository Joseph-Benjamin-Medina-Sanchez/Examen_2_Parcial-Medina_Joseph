# API de Registro de Vuelos

Aplicación web con arquitectura de tres capas (FrontEnd, BackEnd y base de datos MySQL) para el registro, consulta, actualización y eliminación de vuelos.

## Estructura del proyecto

```text
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/vueloController.js
│   │   ├── middlewares/errorHandler.js
│   │   ├── models/vueloModel.js
│   │   ├── routes/vueloRoutes.js
│   │   ├── utils/errors.js
│   │   ├── validators/vueloValidator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── database/
│   └── schema.sql
├── docs/
│   └── decisiones-diseno.md
├── frontend/
│   ├── css/styles.css
│   ├── js/api.js
│   ├── js/app.js
│   ├── Dockerfile
│   ├── index.html
│   └── nginx.conf
├── api.http
├── docker-compose.yml
└── postman_collection.json
```

## Variables de entorno

Definidas en `backend/.env` (ver `backend/.env.example`):

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto de escucha de Express | `3000` |
| `DB_HOST` | Host del servidor MySQL | `localhost` |
| `DB_PORT` | Puerto de MySQL | `3306` |
| `DB_USER` | Usuario de base de datos | `root` |
| `DB_PASSWORD` | Contraseña de MySQL | — |
| `DB_NAME` | Nombre de la base de datos | `vuelos_db` |

## Ejecución con Docker

1. Levantar los servicios:

```bash
docker compose up -d --build
```

2. Accesos:
   - FrontEnd: http://localhost:8080
   - API REST: http://localhost:3000/api
   - MySQL: puerto `3306`

3. Detener los servicios:

```bash
docker compose down
```

## Instalación local

1. Ejecutar el script SQL en MySQL:

```bash
mysql -u root -p < database/schema.sql
```

2. Iniciar el BackEnd:

```bash
cd backend
cp .env.example .env
npm install
npm start
```

3. Abrir `frontend/index.html` o servir la carpeta `frontend/` con un servidor estático.

## Ejemplos de uso de cada endpoint

### `GET /api/vuelos`

```bash
curl "http://localhost:3000/api/vuelos?origen=UIO&estado=programado&orden=ASC&page=1&limit=10"
```

### `GET /api/vuelos/:id`

```bash
curl http://localhost:3000/api/vuelos/1
```

### `POST /api/vuelos`

```bash
curl -X POST http://localhost:3000/api/vuelos \
  -H "Content-Type: application/json" \
  -d '{
    "numero_vuelo": "AR9001",
    "aerolinea": "AeroAndes Regional",
    "origen": "UIO",
    "destino": "GYE",
    "fecha_salida": "2026-12-28T08:00:00",
    "fecha_llegada": "2026-12-28T09:00:00",
    "estado": "programado",
    "capacidad": 110,
    "precio_base": 95.50
  }'
```

### `PUT /api/vuelos/:id`

```bash
curl -X PUT http://localhost:3000/api/vuelos/1 \
  -H "Content-Type: application/json" \
  -d '{
    "numero_vuelo": "AR1001",
    "aerolinea": "AeroAndes Regional",
    "origen": "UIO",
    "destino": "GYE",
    "fecha_salida": "2026-12-22T06:30:00",
    "fecha_llegada": "2026-12-22T07:30:00",
    "estado": "en_vuelo",
    "capacidad": 120,
    "precio_base": 89.50
  }'
```

### `DELETE /api/vuelos/:id`

```bash
curl -X DELETE http://localhost:3000/api/vuelos/1
```

### `GET /api/estadisticas`

```bash
curl http://localhost:3000/api/estadisticas
```
