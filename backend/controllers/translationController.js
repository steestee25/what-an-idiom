const { users } = require('@clerk/clerk-sdk-node');
const translationService = require("../services/translationService");

const translateIdiom = async (req, res) => {
    try {
        const { idiom } = req.params;
        if (!idiom) {
            return res.status(400).json({ error: "Missing idiom parameter" });
        }

        const { userId } = req.auth;
        const user = await users.getUser(userId);
        const userEmail = user.emailAddresses[0].emailAddress;

        const translations = await translationService.translate(idiom, userEmail);
        res.json(translations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const moreContexts = async (req, res) => {
    try {
        const { idiom, currentTranslations } = req.body;
        if (!(idiom && currentTranslations)) {
            return res.status(400).json({ error: "Missing body data" });
        }

        const moreContexts = await translationService.moreContexts(idiom, currentTranslations);
        res.json(moreContexts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = {
    translateIdiom,
    moreContexts,
};