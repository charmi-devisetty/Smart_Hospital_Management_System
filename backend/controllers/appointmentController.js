const Appointment = require('../models/Appointment');
const Bill = require('../models/Bill');

// POST /api/appointments
const createAppointment = async (req, res) => {
  try {
    const { doctor, date, time, reason, type, fee, paymentStatus } = req.body;
    const appointment = await Appointment.create({
      patient: req.user._id, doctor, date, time, reason, type, 
      fee: fee || 500, 
      paymentStatus: paymentStatus || 'Pending'
    });

    // Automatically create a Bill if payment status is Paid
    if (appointment.paymentStatus === 'Paid') {
      await Bill.create({
        patient: req.user._id,
        appointment: appointment._id,
        items: [{ description: 'Consultation Fee', quantity: 1, unitPrice: appointment.fee, total: appointment.fee }],
        subtotal: appointment.fee,
        total: appointment.fee,
        status: 'paid',
        paymentMethod: 'upi', // Default simulation
        paidAt: new Date()
      });
    }

    await appointment.populate(['patient', 'doctor']);
    res.status(201).json(appointment);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/appointments
const getAppointments = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') filter.patient = req.user._id;
    if (req.user.role === 'doctor') filter.doctor = req.user._id;
    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name specialization')
      .sort({ date: -1 });
    res.json(appointments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/appointments/:id
const getAppointmentById = async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id)
      .populate('patient', 'name email phone bloodGroup')
      .populate('doctor', 'name specialization department');
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    res.json(appt);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/appointments/:id
const updateAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('patient', 'name email')
      .populate('doctor', 'name specialization');
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    res.json(appt);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// DELETE /api/appointments/:id
const deleteAppointment = async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Appointment removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/appointments/stats
const getAppointmentStats = async (req, res) => {
  try {
    const stats = await Appointment.aggregate([
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }, { $limit: 30 },
    ]);
    res.json(stats);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { createAppointment, getAppointments, getAppointmentById, updateAppointment, deleteAppointment, getAppointmentStats };
