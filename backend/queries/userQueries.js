const checkUserExistence = `MATCH (u:User {email: $userEmail}) RETURN u`;

const checkIfUserIsAdmin = `MATCH (u: User {email: $userEmail, admin: true}) RETURN u`;

const createUserAndVocabulary = `
    CREATE (u:User {email: $userEmail, admin: false})
    CREATE (u)-[:HAS_VOCABULARY]->(:Vocabulary)
`;

module.exports = {
    checkUserExistence,
    checkIfUserIsAdmin,
    createUserAndVocabulary,
};