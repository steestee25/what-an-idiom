require('dotenv').config();
const app = require('./app');

module.exports = (req, res) => {
  return app(req, res);
};