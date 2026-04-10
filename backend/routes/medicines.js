const router = require('express').Router();
const { getMedicines, createMedicine, updateMedicine, deleteMedicine, getLowStock } = require('../controllers/medicineController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/low-stock', protect, requireRole('pharmacist', 'admin'), getLowStock);
router.route('/').get(protect, getMedicines).post(protect, requireRole('pharmacist', 'admin'), createMedicine);
router.route('/:id').put(protect, requireRole('pharmacist', 'admin'), updateMedicine).delete(protect, requireRole('admin'), deleteMedicine);

module.exports = router;
