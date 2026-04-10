const router = require('express').Router();
const { createBill, getBills, payBill, getRevenueStats } = require('../controllers/billController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/revenue', protect, requireRole('admin'), getRevenueStats);
router.route('/').get(protect, getBills).post(protect, requireRole('pharmacist', 'admin'), createBill);
router.put('/:id/pay', protect, payBill);

module.exports = router;
