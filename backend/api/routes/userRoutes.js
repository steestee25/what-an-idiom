const express = require('express');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');
const userController = require('../../controllers/userController');

const router = express.Router();

/**
 * @swagger
 * /createUser:
 *   post:
 *     summary: Create a new user in the Neo4j database
 *     description: >
 *       This endpoint creates a new user node in the Neo4j database if the 
 *       user does not already exist. It also establishes a relationship to a Vocabulary node.
 *       Authentication is handled via Clerk.
 *     tags:
 *       - Users
 *     responses:
 *       200:
 *         description: User successfully created or already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "OK"
 *       500:
 *         description: Internal server error
 */
router.post('/createUser', ClerkExpressRequireAuth({
    secretKey: process.env.CLERK_SECRET_KEY,
    onError: (error) => {
      console.error('Authentication error:', error);
    }
  }), userController.createUser);

module.exports = router;