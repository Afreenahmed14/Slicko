const router = require('express').Router();
const { subscribe } = require('../homepage/homepage.controller');
router.post('/subscribe', subscribe);
module.exports = router;
