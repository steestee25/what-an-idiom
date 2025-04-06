const translationService = require("../services/translationService");

export const translateIdiom = async (req, res) => {
    try {
        const { idiom } = req.params;
        if (!idiom) {
            return res.status(400).json({ error: "Missing idiom parameter" });
        }

        const translations = await translationService.translate(idiom);
        res.json(translations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};