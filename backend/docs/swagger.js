const swaggerJSDoc = require('swagger-jsdoc');
const path = require('path');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'My API',
    version: '1.0.0',
    description: 'API Documentation',
  },
};

const options = {
  swaggerDefinition,
  apis: [
    path.join(__dirname, '..', 'api/app.js'),
    path.join(__dirname, '..', 'api/routes/*.js')
  ]
};

const swaggerSpec = swaggerJSDoc(options);
module.exports = swaggerSpec;