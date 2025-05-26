const createCollectionByUser = `
    MATCH (u:User {email: $userEmail})
    CREATE (u)-[:HAS_COLLECTION]->(c:Collection {name: $collectionName, createdBy: $userEmail, verified: false, public: $isPublic, sourceLanguage: $sourceLanguage, targetLanguage: $targetLanguage, createdAt: datetime()});
`;

const createCollectionByAdmin = `
    MATCH (u:User {admin: true})
    CREATE (u)-[:HAS_COLLECTION]->(c:Collection {name: $collectionName, createdBy: "What An Idiom! Team", verified: true, public: $isPublic, sourceLanguage: $sourceLanguage, targetLanguage: $targetLanguage, createdAt: datetime()});
`;

const getCollections = `
WITH $userEmail AS inputEmail,
     $sourceLanguage AS srcLang,
     $targetLanguage AS tgtLang
MATCH (u:User)-[:HAS_COLLECTION]->(c:Collection)
RETURN 
  c.name AS collectionName,
  c.public AS isPublic,
  c.createdAt AS createdAt,
  u.email AS createdByEmail,
  u.admin AS isCollectionVerified,
  (u.email = inputEmail) AS isPersonal,
  srcLang,
  tgtLang;
`;

module.exports = {
    createCollectionByUser,
    createCollectionByAdmin,
    getCollections,
};