const Bill = require('../models/Bill');

// POST /api/bills
const createBill = async (req, res) => {
  try {
    const { patient, appointment, prescription, items, tax, discount, paymentMethod } = req.body;
    const subtotal = items.reduce((sum, i) => sum + i.total, 0);
    const total = subtotal + (tax || 0) - (discount || 0);
    const bill = await Bill.create({
      patient, appointment, prescription, items, subtotal, tax, discount, total,
      paymentMethod, generatedBy: req.user._id,
    });
    await bill.populate('patient', 'name email');
    res.status(201).json(bill);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/bills
const getBills = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') filter.patient = req.user._id;
    const bills = await Bill.find(filter)
      .populate('patient', 'name email')
      .populate('appointment')
      .sort({ createdAt: -1 });
    res.json(bills);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/bills/:id/pay
const payBill = async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(
      req.params.id,
      { status: 'paid', paidAt: new Date(), paymentMethod: req.body.paymentMethod || 'cash' },
      { new: true }
    );
    if (!bill) return res.status(404).json({ message: 'Bill not found' });
    res.json(bill);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/bills/revenue
const getRevenueStats = async (req, res) => {
  try {
    const stats = await Bill.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$paidAt' } }, revenue: { $sum: '$total' } } },
      { $sort: { _id: 1 } },
    ]);
    const totalRevenue = await Bill.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);
    res.json({ monthly: stats, total: totalRevenue[0]?.total || 0 });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { createBill, getBills, payBill, getRevenueStats };
