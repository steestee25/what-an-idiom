const express = require('express');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');
const vocabularyController = require('../../controllers/vocabularyController');

const router = express.Router();

/**
 * @swagger
 * /vocabulary/favoriteIdiom:
 *   post:
 *     summary: Mark an idiom as favorite, inserting it into the user's vocabulary (requires authentication)
 *     description: >
 *       This **protected** endpoint toggles the “favorite” status of a given idiom for the authenticated user,
 *       adding it to their vocabulary if it was not already favorited, or removing it if it was.
 *     tags:
 *       - Vocabulary
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               idiom:
 *                 type: string
 *                 description: The idiom to (un)favorite
 *               sourceLanguage:
 *                 type: string
 *                 description: Source language
 *               targetLanguage:
 *                 type: string
 *                 description: Target language
 *               translations:
 *                 type: array
 *                 description: List of example translations already known
 *                 items:
 *                   type: object
 *                   properties:
 *                     examplePhraseSourceLanguage:
 *                       type: string
 *                       description: Example sentence in the source language
 *                     examplePhraseTargetLanguage:
 *                       type: string
 *                       description: Translated example sentence in the target language
 *                     translation:
 *                       type: string
 *                       description: The translation of the idiom
 *                   required:
 *                     - examplePhraseSourceLanguage
 *                     - examplePhraseTargetLanguage
 *                     - translation
 *             required:
 *               - idiom
 *               - sourceLanguage
 *               - targetLanguage
 *               - translations
 *           example:
 *             idiom: "Call it a day"
 *             sourceLanguage: "en"
 *             targetLanguage: "it"
 *             translations:
 *               - examplePhraseSourceLanguage: "It's getting late, let's call it a day."
 *                 examplePhraseTargetLanguage: "Si sta facendo tardi, basta per oggi."
 *                 translation: "Basta per oggi"
 *               - examplePhraseSourceLanguage: "I'm tired, let's call it a day."
 *                 examplePhraseTargetLanguage: "Sono stanco, basta così."
 *                 translation: "Basta così"
 *     responses:
 *       200:
 *         description: Indicates whether the idiom is now marked as favorite
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 favorite:
 *                   type: boolean
 *                   description: true if the idiom is now favorited, false if it was removed
 *               required:
 *                 - favorite
 *             example:
 *               favorite: true
 *       400:
 *         description: Bad request – missing or invalid body
 *       500:
 *         description: Internal server error
 */
router.post('/favoriteIdiom', ClerkExpressRequireAuth({
  secretKey: process.env.CLERK_SECRET_KEY,
  onError: (error) => {
    console.error('Authentication error:', error);
  }
}), vocabularyController.addIdiomVocabulary);

router.get('/:sourceLanguage/:targetLanguage', ClerkExpressRequireAuth({
  secretKey: process.env.CLERK_SECRET_KEY,
  onError: (error) => {
    console.error('Authentication error:', error);
  }
}), vocabularyController.getVocabulary);

module.exports = router;