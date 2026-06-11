const router = require('express').Router();
const { signup, login, me } = require('../controllers/authController');
const { authenticate }       = require('../middlewares/auth');

// Public
router.post('/signup', signup);
router.post('/login',  login);

// Protected
router.get('/me', authenticate, me);

module.exports = router;
