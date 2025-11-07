const express = require('express');
const router = express.Router();
const { register, login, refresh } = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middleware/validation');

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/refresh', refresh);

module.exports = router;
