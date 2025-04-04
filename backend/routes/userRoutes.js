const express = require('express');
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node'; 
const userController = require('../controllers/userController');

const router = express.Router();

router.post('/createUser', ClerkExpressRequireAuth({
    secretKey: process.env.CLERK_SECRET_KEY,
    onError: (error) => {
      console.error('Authentication error:', error);
    }
  }), userController.createUser);

module.exports = router;