const express = require('express');
const router = express.Router();
const { queryLogistics, getLogisticsCompanies } = require('../../controllers/web/LogisticsController');

router.get('/webapi/logistics/query/:orderId', queryLogistics);
router.get('/webapi/logistics/companies', getLogisticsCompanies);

module.exports = router;
