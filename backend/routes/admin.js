const router = require('express').Router();
const { getRevenue } = require('../controllers/revenueController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/revenue', protect, requireRole('admin'), getRevenue);

module.exports = router;
