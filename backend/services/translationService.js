const { GoogleGenerativeAI } = require("@google/generative-ai");
const { translationSchema, moreContextsSchema } = require("../schemas/idiom");
const translationQueries = require("../queries/translationQueries");

const neo4j = require('neo4j-driver');

const URI = process.env.NEO4J_URI;
const USER = process.env.NEO4J_USERNAME;
const PASSWORD = process.env.NEO4J_PASSWORD;
const ADMIN = process.env.ADMIN;

let driver;
let aiClient;

function getDriver() {
  if (!driver) {
    driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));
  }
  return driver;
}

function getAIClient() {
  if (!aiClient) {
    aiClient = new GoogleGenerativeAI(process.env.API_KEY);
  }
  return aiClient;
}

const translate = async (idiom, userEmail) => {

  const trimmedIdiom = idiom.trim();

  const session = getDriver().session();
  try {
    let cypherQuery = translationQueries.fetchTranslationFromUser;
    let result = await session.run(cypherQuery, { userEmail: userEmail, idiom: trimmedIdiom });

    if (result.records.length > 0) {
      const record = result.records[0];
      const object = record.get('result');
      return object;
    }

    if (userEmail !== ADMIN) {
      cypherQuery = translationQueries.fetchTranslationFromAdmin;
      result = await session.run(cypherQuery, { idiom: trimmedIdiom });

      if (result.records.length > 0) {
        const record = result.records[0];
        const object = record.get('result');
        return object;
      }
    }
  } catch (error) {
    throw new Error(`Neo4j query error: ${error.message}`);
  } finally {
    await session.close();
  }

  const model = getAIClient().getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: translationSchema,
      temperature: 0.15,
      seed: 42
    },
  });

  const prompt = translationQueries.fetchTranslationFromGemini(idiom);

  try {
    const resultGemini = await model.generateContent(prompt);
    return JSON.parse(resultGemini.response.text());
  } catch (error) {
    throw new Error(`Error calling Gemini API: ${error.message}`);
  }
};

const moreContexts = async (idiom, currentTranslations) => {
  const model = getAIClient().getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: moreContextsSchema,
      temperature: 0.75,
      seed: 42
    },
  });

  const prompt = translationQueries.fetchMoreContextsFromGemini(idiom, currentTranslations);

  try {
    const resultGemini = await model.generateContent(prompt);
    return JSON.parse(resultGemini.response.text());
  } catch (error) {
    throw new Error(`Error calling Gemini API: ${error.message}`);
  }
};

function _resetClientsForTest() {
  driver = undefined;
  aiClient = undefined;
}

module.exports = {
  translate,
  moreContexts,
  _resetClientsForTest,
};