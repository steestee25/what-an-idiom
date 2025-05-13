const neo4j = require('neo4j-driver');

const URI = process.env.NEO4J_URI;
const USER = process.env.NEO4J_USERNAME;
const PASSWORD = process.env.NEO4J_PASSWORD;

let driver;

function getDriver() {
  if (!driver) {
    driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));
  }
  return driver;
}

const createUser = async (userEmail) => {
  const session = getDriver().session();
  try {
    const result = await session.run(`MATCH (u:User {email: "${userEmail}"}) RETURN u`);
    if (result.records.length === 0) {
      let query = `CREATE (u:User {email: "${userEmail}", admin: false})`;
      query += `\nCREATE (u)-[:HAS_VOCABULARY]->(:Vocabulary)`;
      await session.run(query);
    }
  } catch (error) {
    throw error;
  } finally {
    await session.close();
  }
};

module.exports = { 
  createUser,
};