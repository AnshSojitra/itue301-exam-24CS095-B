const cors = require('cors');
const express = require('express');
const requestLogger = require('./middleware/requestLogger');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandlers');

const app = express();

app.use(requestLogger);
app.use(express.json({ limit: '100kb' }));
app.use(cors());
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
