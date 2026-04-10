const router = require('express').Router();
const { getAllUsers, getUserById, updateUser, deleteUser, getUserStats } = require('../controllers/userController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/stats', protect, requireRole('admin'), getUserStats);
router.get('/', protect, getAllUsers);
router.get('/:id', protect, getUserById);
router.put('/:id', protect, updateUser);
router.delete('/:id', protect, requireRole('admin'), deleteUser);

module.exports = router;
