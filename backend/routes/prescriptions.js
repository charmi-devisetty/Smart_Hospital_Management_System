const router = require('express').Router();
const { createPrescription, getPrescriptions, getPrescriptionById, dispensePrescription, orderPrescription, deliverPrescription, payAndOrderPrescription, acceptOrder } = require('../controllers/prescriptionController');
const { protect, requireRole } = require('../middleware/auth');

router.route('/').get(protect, getPrescriptions).post(protect, requireRole('doctor'), createPrescription);
router.get('/:id', protect, getPrescriptionById);
router.put('/:id/dispense', protect, requireRole('pharmacist'), dispensePrescription);
router.put('/:id/order', protect, requireRole('patient'), orderPrescription);
router.put('/:id/deliver', protect, requireRole('pharmacist'), deliverPrescription);
router.put('/:id/pay-order', protect, requireRole('patient'), payAndOrderPrescription);
router.put('/:id/accept-order', protect, requireRole('pharmacist'), acceptOrder);

module.exports = router;
