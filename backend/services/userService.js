const neo4j = require('neo4j-driver');
const userQueries = require("../queries/userQueries");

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
    const result = await session.run(userQueries.checkUserExistence, { userEmail: userEmail });
    if (result.records.length === 0) {
      await session.run(userQueries.createUserAndVocabulary, { userEmail: userEmail });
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