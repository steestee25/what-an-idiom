const neo4j = require('neo4j-driver');
const vocabularyQueries = require('../queries/vocabularyQueries');
const userQueries = require('../queries/userQueries');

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

        const result = await session.run(vocabularyQueries.checkIfIdiomAlreadyFavorite, { userEmail: userEmail, idiom: idiom, sourceLanguage: sourceLanguage });
        
        if (result.records.length === 0) {
            const isAdmin = await session.run(userQueries.checkIfUserIsAdmin, { userEmail: userEmail });
            if (isAdmin.records.length > 0) {    
                await session.run(vocabularyQueries.setFavoriteIdiomAdmin(idiom, sourceLanguage, targetLanguage, translations));
            } else {
                const idiomInVerifiedVocabulary = await session.run(vocabularyQueries.checkIfIdiomInVerifiedVocabulary, { idiom: idiom, sourceLanguage: sourceLanguage });
                
                if (idiomInVerifiedVocabulary.records.length > 0) {
                    await session.run(vocabularyQueries.setFavoriteIdiomUserFromVerifiedVocabulary, { userEmail: userEmail, idiom: idiom, sourceLanguage: sourceLanguage });
                } else {
                    await session.run(vocabularyQueries.setFavoriteIdiomUser(userEmail, idiom, sourceLanguage, targetLanguage, translations));
                }
            }

            favorite = true;
        } else {
            if (userEmail !== ADMIN) {
                const idiomInVerifiedVocabulary = await session.run(vocabularyQueries.checkIfIdiomInVerifiedVocabulary, { idiom: idiom, sourceLanguage: sourceLanguage });
                
                if (idiomInVerifiedVocabulary.records.length > 0) {
                    await session.run(vocabularyQueries.removeFavoriteIdiomUserFromVerifiedVocabulary, { userEmail: userEmail, idiom: idiom, sourceLanguage: sourceLanguage });
                } else {
                    await session.run(vocabularyQueries.removeFavoriteIdiomUser, { userEmail: userEmail, idiom: idiom, sourceLanguage: sourceLanguage });
                }
            } else {
                await session.run(vocabularyQueries.removeFavoriteIdiomAdmin, { idiom: idiom, sourceLanguage: sourceLanguage });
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

module.exports = { 
    addIdiomVocabulary, 
};