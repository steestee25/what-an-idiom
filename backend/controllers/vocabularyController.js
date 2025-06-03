const vocabularyService = require("../services/vocabularyService");
const { idiomSchema } = require("../schemas/idiom");
const { users } = require('@clerk/clerk-sdk-node');
const Ajv = require("ajv");
const ajv = new Ajv();

const addIdiomVocabulary = async (req, res) => {
    const { userId } = req.auth;
    const user = await users.getUser(userId);
    const userEmail = user.emailAddresses[0].emailAddress;
    
    try {
        let data;
        try {
            data = req.body;
        } catch (error) {
            return res.status(400).json({ error: "Invalid JSON format" });
        }
        
        const validate = ajv.compile(idiomSchema);
        const valid = validate(data);

        if (!valid) {
            return res.status(400).json({ error: "Invalid JSON format" });
        }

        const favorite = await vocabularyService.addIdiomVocabulary(data, userEmail);
        return res.status(200).json({ favorite });
    } catch (error) {
        return res.status(500).json({ error: "Internal Server Error", message: error.message });
    }
};

const getVocabulary = async (req, res) => {
    const { userId } = req.auth;
    const user = await users.getUser(userId);
    const userEmail = user.emailAddresses[0].emailAddress;

    try {
        const { sourceLanguage, targetLanguage } = req.params;
        if (!sourceLanguage || !targetLanguage) {
            return res.status(400).json({ error: "Invalid JSON format" });
        }

        const vocabulary = await vocabularyService.getVocabulary(userEmail, sourceLanguage, targetLanguage);
        return res.status(200).json(vocabulary);
    } catch (error) {
        return res.status(500).json({ error: "Internal Server Error", message: error.message });
    }
};

module.exports = { 
    addIdiomVocabulary, 
    getVocabulary,
};