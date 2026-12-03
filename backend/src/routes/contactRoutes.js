const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { submitContactMessage, getContactMessages } = require('../controllers/contactController');
const authMiddleware = require('../middleware/authMiddleware');

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many messages sent. Please try again later.',
  },
});

router.post('/', contactLimiter, submitContactMessage);
router.get('/', authMiddleware, getContactMessages);

module.exports = router;
