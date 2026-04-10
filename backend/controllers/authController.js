const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role, phone, specialization, qualification, experience, department, gender, dateOfBirth, bloodGroup, address } = req.body;

    if (role === 'patient') {
      if (!email) return res.status(400).json({ message: 'Email is required for patients' });
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ message: 'Email already registered' });
    }

    // Generate 4-digit userID for staff roles
    let userID;
    if (['doctor', 'pharmacist', 'admin'].includes(role)) {
      let unique = false;
      while (!unique) {
        userID = String(Math.floor(1000 + Math.random() * 9000));
        const existing = await User.findOne({ userID });
        if (!existing) unique = true;
      }
    }

    const userData = {
      name, password, role, phone, gender, dateOfBirth, bloodGroup, address,
      ...(role === 'patient' ? { email } : { userID }),
      ...(role === 'doctor' ? { specialization, qualification, experience, department } : {}),
    };

    const user = await User.create(userData);
    res.status(201).json({
      _id: user._id, name: user.name, email: user.email, userID: user.userID,
      role: user.role, token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, userID, password, role } = req.body;
    let user;

    if (role === 'patient') {
      user = await User.findOne({ email, role: 'patient' });
    } else {
      user = await User.findOne({ userID, role });
    }

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      _id: user._id, name: user.name, email: user.email, userID: user.userID,
      role: user.role, token: generateToken(user._id),
      avatar: user.avatar, specialization: user.specialization,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json(req.user);
};

module.exports = { register, login, getMe };
