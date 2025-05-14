const express = require('express');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');
const translationController = require('../../controllers/translationController');

const router = express.Router();

/**
 * @swagger
 * /translation/{idiom}:
 *   get:
 *     summary: Retrieve translations for the specified idiom (requires authentication)
 *     description: >
 *     This **protected** endpoint returns translation data for a given idiom, including:
 *       - Whether the input is an idiom
 *       - Whether it's offensive
 *       - Whether it has been verified
 *       - Translations with example phrases in both source and target languages
 *       
 *     tags:
 *       - Translations
 *     parameters:
 *       - in: path
 *         name: idiom
 *         required: true
 *         schema:
 *           type: string
 *         description: The idiom to translate (e.g., "call it a day")
 *     responses:
 *       200:
 *         description: A JSON object containing idiom translation data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 isIdiom:
 *                   type: boolean
 *                   example: true
 *                 isIdiomVerified:
 *                   type: boolean
 *                   example: false
 *                 isOffensive:
 *                   type: boolean
 *                   example: false
 *                 idiom:
 *                   type: string
 *                   example: "call it a day"
 *                 sourceLanguage:
 *                   type: string
 *                   enum: [eng, ita]
 *                   example: "eng"
 *                 targetLanguage:
 *                   type: string
 *                   enum: [eng, ita]
 *                   example: "ita"
 *                 translations:
 *                   type: array
 *                   minItems: 1
 *                   maxItems: 3
 *                   items:
 *                     type: object
 *                     properties:
 *                       translation:
 *                         type: string
 *                         example: "chiudere bottega"
 *                       examplePhraseSourceLanguage:
 *                         type: string
 *                         example: "Let's call it a day and go home."
 *                       examplePhraseTargetLanguage:
 *                         type: string
 *                         example: "Chiudiamo bottega e andiamo a casa."
 *                     required:
 *                       - translation
 *                       - examplePhraseSourceLanguage
 *                       - examplePhraseTargetLanguage
 *       500:
 *         description: Internal server error
 */
router.get('/:idiom', ClerkExpressRequireAuth({
  secretKey: process.env.CLERK_SECRET_KEY,
  onError: (error) => {
    console.error('Authentication error:', error);
  }
}), translationController.translateIdiom);

router.post('/moreContexts', ClerkExpressRequireAuth({
  secretKey: process.env.CLERK_SECRET_KEY,
  onError: (error) => {
    console.error('Authentication error:', error);
  }
}), translationController.moreContexts);

module.exports = router;