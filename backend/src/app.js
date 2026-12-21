const express = require('express');
const cors = require('cors');
const vueloRoutes = require('./routes/vueloRoutes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', vueloRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
