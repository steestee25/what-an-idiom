const neo4j = require('neo4j-driver');
const vocabularyQueries = require('../queries/vocabularyQueries');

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

const addIdiomVocabulary = async (translatedIdiom, userEmail) => {
    let favorite;
    const session = getDriver().session();

    try {
        const { idiom, sourceLanguage, targetLanguage, translations } = translatedIdiom;

        const result = await session.run(vocabularyQueries.checkIfIdiomAlreadyFavorite, { userEmail, idiom, sourceLanguage });
        
        if (result.records.length === 0) {
            if (userEmail === ADMIN) {
                await session.run(vocabularyQueries.setFavoriteIdiomAdmin(idiom, sourceLanguage, targetLanguage, translations));
            } else {
                const idiomInVerifiedVocabulary = await session.run(vocabularyQueries.checkIfIdiomInVerifiedVocabulary, { idiom, sourceLanguage });
                
                if (idiomInVerifiedVocabulary.records.length > 0) {
                    await session.run(vocabularyQueries.setFavoriteIdiomUserFromVerifiedVocabulary, { userEmail, idiom, sourceLanguage });
                } else {
                    await session.run(vocabularyQueries.setFavoriteIdiomUser(userEmail, idiom, sourceLanguage, targetLanguage, translations));
                }
            }

            favorite = true;
        } else {
            if (userEmail !== ADMIN) {
                const idiomInVerifiedVocabulary = await session.run(vocabularyQueries.checkIfIdiomInVerifiedVocabulary, { idiom, sourceLanguage });
                
                if (idiomInVerifiedVocabulary.records.length > 0) {
                    await session.run(vocabularyQueries.removeFavoriteIdiomUserFromVerifiedVocabulary, { userEmail, idiom, sourceLanguage });
                } else {
                    await session.run(vocabularyQueries.removeFavoriteIdiomUser, { userEmail, idiom, sourceLanguage });
                }
            } else {
                await session.run(vocabularyQueries.removeFavoriteIdiomAdmin, { idiom, sourceLanguage });
            }

            favorite = false;
        }
    } catch (error) {
        throw error;
    } finally {
        await session.close();
    }

    return favorite;
}

const getVocabulary = async (userEmail, sourceLanguage, targetLanguage) => {
    const session = getDriver().session();

    try {
        const result = await session.run(
            vocabularyQueries.getVocabulary,
            { userEmail, sourceLanguage, targetLanguage }
        );

        const idioms = result.records[0]?.get("idioms") || [];

        return idioms;
    } catch (error) {
        throw error;
    } finally {
        await session.close();
    }
};

module.exports = { 
    addIdiomVocabulary, 
    getVocabulary,
};