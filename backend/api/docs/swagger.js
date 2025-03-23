const swaggerJSDoc = require('swagger-jsdoc');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Backend API',
    version: '1.0.0',
    description: 'API Documentation',
  },
};

const options = {
  swaggerDefinition,
  apis: ['./api/api.js'],
};

const swaggerSpec = swaggerJSDoc(options);
module.exports = swaggerSpec;
