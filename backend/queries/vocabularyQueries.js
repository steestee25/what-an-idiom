const checkIfIdiomAlreadyFavorite = `
    MATCH (u:User {email: $userEmail})-[:HAS_VOCABULARY]->(v:Vocabulary)
    MATCH (v)-[:CONTAINS_IDIOM]->(i:Idiom) WHERE toLower(i.expression) = toLower($idiom) AND i.language = $sourceLanguage 
    RETURN i
`;

const setFavoriteIdiomAdmin = (idiom, sourceLanguage, targetLanguage, translations) => {
    let query = `MATCH (u:User {admin: true})-[:HAS_VOCABULARY]->(v:Vocabulary)`;
    query += `\nCREATE (i:Idiom {expression: "${idiom}", language: "${sourceLanguage}", isIdiomVerified: true})`;
    query += `\nCREATE (v)-[:CONTAINS_IDIOM]->(i)`;
    
    let ctxIndex = 0;
    translations.forEach((translation, index) => {
        query += `\nCREATE (i)-[:TRANSLATES_INTO {sourceLanguage: "${sourceLanguage}", targetLanguage: "${targetLanguage}"}]->(t${index}:Idiom {expression: "${translation.translation}", language: "${targetLanguage}", isIdiomVerified: true})`;
        query += `\nCREATE (i)-[:APPEARS_IN]->(c${ctxIndex}:Context {phrase: "${translation.examplePhraseSourceLanguage}", language: "${sourceLanguage}"})`;
        query += `\nCREATE (t${index})-[:APPEARS_IN]->(c${ctxIndex + 1}:Context {phrase: "${translation.examplePhraseTargetLanguage}", language: "${targetLanguage}"})`;
        query += `\nCREATE (c${ctxIndex})-[:ASSOCIATED_WITH]->(c${ctxIndex + 1})`;
        query += `\nCREATE (c${ctxIndex + 1})-[:ASSOCIATED_WITH]->(c${ctxIndex})`;
        query += `\nCREATE (t${index})-[:TRANSLATES_INTO {sourceLanguage: "${targetLanguage}", targetLanguage: "${sourceLanguage}"}]->(i)`;
        query += `\nCREATE (v)-[:CONTAINS_IDIOM]->(t${index})`;
        ctxIndex += 2;
    });

    return query;
};

const checkIfIdiomInVerifiedVocabulary = `
    MATCH (u:User {admin: true})-[:HAS_VOCABULARY]->(v:Vocabulary) 
    MATCH (v)-[:CONTAINS_IDIOM]->(i:Idiom) WHERE toLower(i.expression) = toLower($idiom) AND i.language = $sourceLanguage 
    RETURN i
`;

const setFavoriteIdiomUserFromVerifiedVocabulary = `
    MATCH (admin:User {admin: true})-[:HAS_VOCABULARY]->(adminVocabulary:Vocabulary)
    MATCH (adminVocabulary)-[:CONTAINS_IDIOM]->(idiom:Idiom) WHERE toLower(idiom.expression) = toLower($idiom) AND idiom.language = $sourceLanguage
    MATCH (idiom)-[:TRANSLATES_INTO]->(t)
    MATCH (user:User {email: $userEmail})-[:HAS_VOCABULARY]->(userVocabulary:Vocabulary)
    MERGE (userVocabulary)-[:CONTAINS_IDIOM]->(idiom)
    CREATE (userVocabulary)-[:CONTAINS_IDIOM]->(t)
`;

const setFavoriteIdiomUser = (userEmail, idiom, sourceLanguage, targetLanguage, translations) => {
    let query = `MATCH (u:User {email: "${userEmail}"})-[:HAS_VOCABULARY]->(v:Vocabulary)`;
    query += `\nCREATE (i:Idiom {expression: "${idiom}", language: "${sourceLanguage}", isIdiomVerified: false})`;
    query += `\nCREATE (v)-[:CONTAINS_IDIOM]->(i)`;
    
    let ctxIndex = 0;
    translations.forEach((translation, index) => {
        query += `\nCREATE (i)-[:TRANSLATES_INTO {sourceLanguage: "${sourceLanguage}", targetLanguage: "${targetLanguage}"}]->(t${index}:Idiom {expression: "${translation.translation}", language: "${targetLanguage}", isIdiomVerified: false})`;
        query += `\nCREATE (i)-[:APPEARS_IN]->(c${ctxIndex}:Context {phrase: "${translation.examplePhraseSourceLanguage}", language: "${sourceLanguage}"})`;
        query += `\nCREATE (t${index})-[:APPEARS_IN]->(c${ctxIndex + 1}:Context {phrase: "${translation.examplePhraseTargetLanguage}", language: "${targetLanguage}"})`;
        query += `\nCREATE (c${ctxIndex})-[:ASSOCIATED_WITH]->(c${ctxIndex + 1})`;
        query += `\nCREATE (c${ctxIndex + 1})-[:ASSOCIATED_WITH]->(c${ctxIndex})`;
        query += `\nCREATE (t${index})-[:TRANSLATES_INTO {sourceLanguage: "${targetLanguage}", targetLanguage: "${sourceLanguage}"}]->(i)`;
        query += `\nCREATE (v)-[:CONTAINS_IDIOM]->(t${index})`;
        ctxIndex += 2;
    });

    return query;
};

const removeFavoriteIdiomUserFromVerifiedVocabulary = `
    MATCH (admin:User {admin: true})-[:HAS_VOCABULARY]->(adminVocabulary:Vocabulary)-[:CONTAINS_IDIOM]->(idiom:Idiom)
    WHERE toLower(idiom.expression) = toLower($idiom)
    AND idiom.language = $sourceLanguage
    MATCH (user:User {email: $userEmail})-[:HAS_VOCABULARY]->(userVocabulary:Vocabulary)
    OPTIONAL MATCH (idiom)-[:TRANSLATES_INTO]->(translation:Idiom)
    WITH userVocabulary, collect(distinct idiom) + collect(distinct translation) AS targets
    UNWIND targets AS t
    MATCH (userVocabulary)-[r:CONTAINS_IDIOM]->(t)
    DELETE r;
`;

const removeFavoriteIdiomUser = `
    MATCH (u:User {email: $userEmail})-[:HAS_VOCABULARY]->(v:Vocabulary)-[:CONTAINS_IDIOM]->(i:Idiom)
    WHERE toLower(i.expression) = toLower($idiom) AND i.language = $sourceLanguage
    MATCH (i)-[:TRANSLATES_INTO]->(t:Idiom)
    MATCH (t)-[:APPEARS_IN]->(c1:Context)
    MATCH (i)-[:APPEARS_IN]->(c2:Context)
    DETACH DELETE i, t, c1, c2
`;

const removeFavoriteIdiomAdmin = `
    MATCH (u:User {admin: true})-[:HAS_VOCABULARY]->(v:Vocabulary)-[:CONTAINS_IDIOM]->(i:Idiom)
    WHERE toLower(i.expression) = toLower($idiom) AND i.language = $sourceLanguage
    MATCH (i)-[:TRANSLATES_INTO]->(t:Idiom)
    MATCH (t)-[:APPEARS_IN]->(c1:Context)
    MATCH (i)-[:APPEARS_IN]->(c2:Context)
    DETACH DELETE i, t, c1, c2
`;

const getVocabulary = `
    WITH $userEmail AS email,
        $sourceLanguage AS srcLang,
        $targetLanguage AS tgtLang

    MATCH (u:User {email: email})
    -[:HAS_VOCABULARY]->(:Vocabulary)
    -[:CONTAINS_IDIOM]->(i:Idiom {language: srcLang})

    MATCH (i)-[t:TRANSLATES_INTO {
        sourceLanguage: srcLang,
        targetLanguage: tgtLang
        }]->(ti:Idiom {language: tgtLang})

    OPTIONAL MATCH 
    (i)-[:APPEARS_IN]->(cs:Context)
    -[:ASSOCIATED_WITH]->(ct:Context)<-[:APPEARS_IN]-(ti)
    WHERE cs.language = srcLang AND ct.language = tgtLang

    WITH 
    i,
    t.sourceLanguage   AS sourceLanguage,
    t.targetLanguage   AS targetLanguage,
    collect({
        translation:                  ti.expression,
        examplePhraseSourceLanguage: cs.phrase,
        examplePhraseTargetLanguage: ct.phrase
    })                              AS translations

    RETURN collect({
        idiom:        i.expression,
        sourceLanguage:    sourceLanguage,
        targetLanguage:    targetLanguage,
        isIdiomVerified:   i.isIdiomVerified,
        translations:      translations
    }) AS idioms;
`;

module.exports = {
    checkIfIdiomAlreadyFavorite,
    setFavoriteIdiomAdmin,
    checkIfIdiomInVerifiedVocabulary,
    setFavoriteIdiomUserFromVerifiedVocabulary,
    setFavoriteIdiomUser,
    removeFavoriteIdiomUserFromVerifiedVocabulary,
    removeFavoriteIdiomUser,
    removeFavoriteIdiomAdmin,
    getVocabulary,
};