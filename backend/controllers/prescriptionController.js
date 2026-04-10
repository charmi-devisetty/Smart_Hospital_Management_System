const Prescription = require('../models/Prescription');
const Bill = require('../models/Bill');

// POST /api/prescriptions
const createPrescription = async (req, res) => {
  try {
    const { patient, appointment, medicines, diagnosis, notes } = req.body;
    const prescription = await Prescription.create({
      patient, doctor: req.user._id, appointment, medicines, diagnosis, notes,
    });
    await prescription.populate(['patient', 'doctor']);
    res.status(201).json(prescription);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/prescriptions
const getPrescriptions = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') filter.patient = req.user._id;
    if (req.user.role === 'doctor') filter.doctor = req.user._id;
    const prescriptions = await Prescription.find(filter)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/prescriptions/:id
const getPrescriptionById = async (req, res) => {
  try {
    const rx = await Prescription.findById(req.params.id)
      .populate('patient', 'name email phone dateOfBirth bloodGroup')
      .populate('doctor', 'name specialization qualification')
      .populate('dispensedBy', 'name');
    if (!rx) return res.status(404).json({ message: 'Prescription not found' });
    res.json(rx);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/prescriptions/:id/dispense
const dispensePrescription = async (req, res) => {
  try {
    const rx = await Prescription.findByIdAndUpdate(
      req.params.id,
      { isDispensed: true, dispensedAt: new Date(), dispensedBy: req.user._id },
      { new: true }
    );
    if (!rx) return res.status(404).json({ message: 'Prescription not found' });
    res.json(rx);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/prescriptions/:id/order
const orderPrescription = async (req, res) => {
  try {
    const rx = await Prescription.findByIdAndUpdate(
      req.params.id,
      { orderStatus: 'ordered' },
      { new: true }
    );
    if (!rx) return res.status(404).json({ message: 'Prescription not found' });
    res.json(rx);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/prescriptions/:id/deliver
const deliverPrescription = async (req, res) => {
  try {
    const rx = await Prescription.findByIdAndUpdate(
      req.params.id,
      { orderStatus: 'delivered', isDispensed: true, dispensedAt: new Date(), dispensedBy: req.user._id },
      { new: true }
    );
    if (!rx) return res.status(404).json({ message: 'Prescription not found' });
    res.json(rx);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const payAndOrderPrescription = async (req, res) => {
  try {
    const rx = await Prescription.findById(req.params.id);
    if (!rx) return res.status(404).json({ message: 'Prescription not found' });

    const medicines = rx.medicines || [];
    const medCount = medicines.length;
    const items = medicines.map(m => ({
      description: m.name,
      quantity: 1,
      unitPrice: 100,
      total: 100
    }));
    const total = medCount * 100;

    await Bill.create({
      patient: rx.patient,
      prescription: rx._id,
      items,
      subtotal: total,
      total,
      status: 'paid',
      paymentMethod: 'upi',
      paidAt: new Date()
    });

    rx.orderStatus = 'paid';
    await rx.save();
    res.json(rx);
  } catch (err) { 
    console.error('PAYMENT_ERROR:', err);
    res.status(500).json({ message: err.message }); 
  }
};

const acceptOrder = async (req, res) => {
  try {
    const rx = await Prescription.findByIdAndUpdate(
      req.params.id,
      { orderStatus: 'accepted-order' },
      { new: true }
    );
    if (!rx) return res.status(404).json({ message: 'Prescription not found' });
    res.json(rx);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { createPrescription, getPrescriptions, getPrescriptionById, dispensePrescription, orderPrescription, deliverPrescription, payAndOrderPrescription, acceptOrder };
