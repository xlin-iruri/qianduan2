var express = require('express');
var router = express.Router();

/* GET API status */
router.get('/', function(req, res, next) {
  res.json({ 
    status: 'ok', 
    message: 'API Server is running',
    timestamp: new Date().toISOString() 
  });
});

module.exports = router;
