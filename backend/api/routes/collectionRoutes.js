const express = require('express');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');
const collectionController = require('../../controllers/collectionController');

const router = express.Router();

router.post('/createCollection', ClerkExpressRequireAuth({
  secretKey: process.env.CLERK_SECRET_KEY,
  onError: (error) => {
    console.error('Authentication error:', error);
  }
}), collectionController.createCollection);

module.exports = router;