const User = require('../models/User');

// GET /api/users
const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    let filter = role ? { role } : {};
    
    // Security: Non-admins can only search for doctors
    if (req.user.role !== 'admin') {
      filter.role = 'doctor';
    }

    const users = await User.find(filter).select('-password').sort({ name: 1 });
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/users/:id
const updateUser = async (req, res) => {
  try {
    // Security: Only admins can update other users.
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
        return res.status(403).json({ message: 'Not authorized to update this user' });
    }

    const { password, role, ...updateData } = req.body;
    // Security: Non-admins cannot change their role.
    if (req.user.role !== 'admin') {
        delete updateData.role;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/users/stats
const getUserStats = async (req, res) => {
  try {
    const stats = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);
    res.json(stats);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, getUserStats };
