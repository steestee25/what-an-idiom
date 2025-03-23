const express = require('express');
const app = express();
const path = require('path');

// Neo4j
const neo4j = require('neo4j-driver');
const URI = process.env.NEO4J_URI;
const USER = process.env.NEO4J_USERNAME;
const PASSWORD = process.env.NEO4J_PASSWORD;
const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

//Swagger
const swaggerUI = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');

app.get('/', (req, res) => {
    res.send('Root GET successful');
});

app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec));

app.get('/api-docs/swagger-ui.css', (req, res) => {
  res.setHeader('Content-Type', 'text/css');
  res.sendFile(path.join(__dirname, '..', 'node_modules/swagger-ui-dist/swagger-ui.css'));
});

/**
 * @swagger
 * /db:
 *   get:
 *     summary: Retrieve all nodes of the database
 *     responses:
 *       200:
 *         description: A list of nodes
 */
app.get('/db', async (req, res) => {
    const session = driver.session();
    try {
        const result = await session.run('MATCH (n) RETURN n');
        const nodes = result.records.map(record => record.get('n').properties);
        res.json(nodes);
    } catch (error) {
        console.error('Error fetching nodes:', error);
        res.status(500).json({ error: 'Failed to fetch nodes!' });
    } finally {
        await session.close();
    }
});

module.exports = app;