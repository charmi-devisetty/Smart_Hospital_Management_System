const router = require('express').Router();
const { createAppointment, getAppointments, getAppointmentById, updateAppointment, deleteAppointment, getAppointmentStats } = require('../controllers/appointmentController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/stats', protect, requireRole('admin'), getAppointmentStats);
router.route('/').get(protect, getAppointments).post(protect, requireRole('patient'), createAppointment);
router.route('/:id').get(protect, getAppointmentById).put(protect, updateAppointment).delete(protect, requireRole('admin', 'patient'), deleteAppointment);

module.exports = router;
