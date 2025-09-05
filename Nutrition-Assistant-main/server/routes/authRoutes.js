const express = require('express');
const router = express.Router();
const { 
  registerUser, 
  loginUser, 
  getCurrentUser, 
  updateUser 
} = require('../controllers/authController');
const auth = require('../middleware/auth');

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected routes
router.get('/me', auth, getCurrentUser);
router.put('/me', auth, updateUser);

router.get('/test', (req, res) => {
  console.log("🔥 /api/auth/test HIT");
  res.send('✅ Auth route working');
});

module.exports = router;
