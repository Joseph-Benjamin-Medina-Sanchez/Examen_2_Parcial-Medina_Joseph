const express = require('express');
const vueloController = require('../controllers/vueloController');

const router = express.Router();

router.get('/estadisticas', vueloController.obtenerEstadisticas);
router.get('/vuelos', vueloController.listarVuelos);
router.get('/vuelos/:id', vueloController.obtenerVuelo);
router.post('/vuelos', vueloController.crearVuelo);
router.put('/vuelos/:id', vueloController.actualizarVuelo);
router.delete('/vuelos/:id', vueloController.eliminarVuelo);

module.exports = router;
