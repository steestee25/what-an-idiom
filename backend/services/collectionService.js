const neo4j = require('neo4j-driver');
const collectionQueries = require('../queries/collectionQueries');

const URI = process.env.NEO4J_URI;
const USER = process.env.NEO4J_USERNAME;
const PASSWORD = process.env.NEO4J_PASSWORD;
const ADMIN = process.env.ADMIN;

let driver;

function getDriver() {
  if (!driver) {
    driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));
  }
  return driver;
};

const createCollection = async (collectionName, userEmail, isPublic, sourceLanguage, targetLanguage) => {
    const session = getDriver().session();

    try {
        const adminEmail = process.env.ADMIN;

        if (userEmail === adminEmail) {
            await session.run(collectionQueries.createCollectionByAdmin, { collectionName, isPublic, sourceLanguage, targetLanguage });
        } else {
            await session.run(collectionQueries.createCollectionByUser, { userEmail, collectionName, isPublic, sourceLanguage, targetLanguage });
        }
    } catch (error) {
        throw new Error(`Neo4j query error: ${error.message}`);
    } finally {
        await session.close();
    }
};

const getCollections = async (userEmail, sourceLanguage, targetLanguage) => {
    const session = getDriver().session();

    try {
        const result = await session.run(
            collectionQueries.getCollections,
            { userEmail, sourceLanguage, targetLanguage }
        );

        const collections = result.records.map(record => ({
            name: record.get("collectionName"),
            isPublic: record.get("isPublic"),
            createdByEmail: record.get("createdByEmail"),
            isCollectionVerified: record.get("isCollectionVerified"),
            isPersonal: record.get("isPersonal"),
            sourceLanguage: record.get("srcLang"),
            targetLanguage: record.get("tgtLang")
        }));

        return collections;
    } catch (error) {
        throw error;
    } finally {
        await session.close();
    }
};

module.exports = {
    createCollection,
    getCollections
};