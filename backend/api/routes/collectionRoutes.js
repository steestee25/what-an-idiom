const express = require('express');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');
const collectionController = require('../../controllers/collectionController');

const router = express.Router();

/**
 * @swagger
 * /collection/createCollection:
 *   post:
 *     summary: Create a new idiom collection (requires authentication)
 *     description: >
 *       This **protected** endpoint creates a new collection of idioms associated with the authenticated user.
 *       If the user is an admin, the collection will be marked as verified and attributed to the platform team.
 *       Otherwise, it will be linked to the authenticated user and unverified.
 *       
 *     tags:
 *       - Collections
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - collectionName
 *               - isPublic
 *               - sourceLanguage
 *               - targetLanguage
 *             properties:
 *               collectionName:
 *                 type: string
 *                 example: "Italian Idioms for Beginners"
 *               isPublic:
 *                 type: boolean
 *                 example: true
 *               sourceLanguage:
 *                 type: string
 *                 enum: [eng, ita]
 *                 example: "eng"
 *               targetLanguage:
 *                 type: string
 *                 enum: [eng, ita]
 *                 example: "ita"
 *     responses:
 *       200:
 *         description: Collection created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "OK"
 *       400:
 *         description: Missing body data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Missing body data"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Neo4j query error: ..."
 */
/**
 * @swagger
 * /collection/{sourceLanguage}/{targetLanguage}:
 *   get:
 *     summary: Retrieve collections for a given language pair (requires authentication)
 *     description: >
 *       This **protected** endpoint retrieves all idiom collections for the specified source and target language pair that the authenticated user has access to.
 *       It includes public collections, the user's personal collections, and verified collections.
 *       
 *     tags:
 *       - Collections
 *     parameters:
 *       - in: path
 *         name: sourceLanguage
 *         required: true
 *         schema:
 *           type: string
 *           enum: [eng, ita]
 *         description: The source language code.
 *         example: "eng"
 *       - in: path
 *         name: targetLanguage
 *         required: true
 *         schema:
 *           type: string
 *           enum: [eng, ita]
 *         description: The target language code.
 *         example: "ita"
 *     responses:
 *       200:
 *         description: A list of collections available to the user
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   name:
 *                     type: string
 *                     example: "Finance"
 *                   sourceLanguage:
 *                     type: string
 *                     enum: [eng, ita]
 *                     example: "eng"
 *                   targetLanguage:
 *                     type: string
 *                     enum: [eng, ita]
 *                     example: "ita"
 *                   isPublic:
 *                     type: boolean
 *                     example: true
 *                   isPersonal:
 *                     type: boolean
 *                     example: true
 *                   isCollectionVerified:
 *                     type: boolean
 *                     example: true
 *                   createdByEmail:
 *                     type: string
 *                     format: email
 *                     example: "example@mail.com"
 *       400:
 *         description: Invalid parameters or missing data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid language codes"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Neo4j query error: ..."
 */
router.post('/createCollection', ClerkExpressRequireAuth({
  secretKey: process.env.CLERK_SECRET_KEY,
  onError: (error) => {
    console.error('Authentication error:', error);
  }
}), collectionController.createCollection);

router.get('/:sourceLanguage/:targetLanguage', ClerkExpressRequireAuth({
  secretKey: process.env.CLERK_SECRET_KEY,
  onError: (error) => {
    console.error('Authentication error:', error);
  }
}), collectionController.getCollections);

module.exports = router;