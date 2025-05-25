const createCollectionByUser = `
    MATCH (u:User {email: $userEmail})
    CREATE (u)-[:HAS_COLLECTION]->(c:Collection {name: $collectionName, createdBy: $userEmail, verified: false, public: $isPublic, sourceLanguage: $sourceLanguage, targetLanguage: $targetLanguage});
`;

const createCollectionByAdmin = `
    MATCH (u:User {admin: true})
    CREATE (u)-[:HAS_COLLECTION]->(c:Collection {name: $collectionName, createdBy: "What An Idiom! Team", verified: true, public: $isPublic, sourceLanguage: $sourceLanguage, targetLanguage: $targetLanguage});
`;

module.exports = {
    createCollectionByUser,
    createCollectionByAdmin,
};