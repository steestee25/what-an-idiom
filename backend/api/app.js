const express = require('express');
const path = require('path');
const swaggerUI = require('swagger-ui-express');
const swaggerSpec = require('../docs/swagger');

const app = express();
//app.use(express.json());

const userRoutes = require('./routes/userRoutes');
const translationRoutes = require('./routes/translationRoutes');
const vocabularyRoutes = require('./routes/vocabularyRoutes');
const collectionRoutes = require('./routes/collectionRoutes');

app.get('/', (req, res) => {
    res.json('Root endpoint')
});
app.use('/translation', translationRoutes);
app.use('/user', userRoutes);
app.use('/vocabulary', vocabularyRoutes);
app.use('/docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec));
app.use('/collection', collectionRoutes);

app.get('/api-docs/swagger-ui.css', (req, res) => {
  res.setHeader('Content-Type', 'text/css');
  res.sendFile(path.join(__dirname, '..', 'node_modules/swagger-ui-dist/swagger-ui.css'));
});

module.exports = app;