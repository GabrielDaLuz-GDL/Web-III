const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const usuarioRoutes = require('./usuarioRoutes');

router.post('/login', authController.login);
router.post('/login/google', authController.loginGoogle);
router.use('/usuarios', usuarioRoutes);

module.exports = router;
