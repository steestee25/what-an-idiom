const express = require('express');
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node'; 
const translationController = require('../controllers/translationController');

const router = express.Router();

/**
 * @swagger
 * /translation/:idiom:
 *   get:
 *     summary: Retrieve translations for the specified idiom
 *     responses:
 *       200:
 *         description: A JSON of translations
 */
router.get('/:idiom', translationController.translateIdiom);
//For now we are keeping both the endpoints /:idiom and /protected/:idiom for faster testing (PC side)
router.get('/protected/:idiom', ClerkExpressRequireAuth({
    secretKey: process.env.CLERK_SECRET_KEY,
    onError: (error) => {
      console.error('Authentication error:', error);
    }
  }), translationController.translateIdiom);

module.exports = router;