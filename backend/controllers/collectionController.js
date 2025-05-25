const { users } = require('@clerk/clerk-sdk-node');
const collectionService = require("../services/collectionService");

const createCollection = async (req, res) => {
    try {
        console.log('Request body:', req.body);
        const { collectionName, isPublic, sourceLanguage, targetLanguage } = req.body;

        if (
            collectionName == null ||
            isPublic == null ||
            sourceLanguage == null ||
            targetLanguage == null
        ) {
            return res.status(400).json({ error: "Missing body data" });
        }


        const { userId } = req.auth;
        const user = await users.getUser(userId);
        const userEmail = user.emailAddresses[0].emailAddress;

        await collectionService.createCollection(collectionName, userEmail, isPublic, sourceLanguage, targetLanguage);
        res.status(200).json({ message: "OK" });
    } catch (error) {
        console.error('Error in createCollection controller:', error);
        res.status(500).json({ error: error.message });
    }
};

const getCollections = async (req, res) => {
    const { userId } = req.auth;
    const user = await users.getUser(userId);
    const userEmail = user.emailAddresses[0].emailAddress;
    console.log('User email:', userEmail);
    try {
        const { sourceLanguage, targetLanguage } = req.params;
        if (!sourceLanguage || !targetLanguage) {
            return res.status(400).json({ error: "Invalid JSON format" });
        }

        const vocabulary = await collectionService.getCollections(userEmail, sourceLanguage, targetLanguage);
        return res.status(200).json(vocabulary);
    } catch (error) {
        return res.status(500).json({ error: "Internal Server Error", message: error.message });
    }
};

module.exports = {
    createCollection,
    getCollections
};