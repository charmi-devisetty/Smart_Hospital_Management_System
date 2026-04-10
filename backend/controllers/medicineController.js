const Medicine = require('../models/Medicine');

// GET /api/medicines
const getMedicines = async (req, res) => {
  try {
    const { search, category } = req.query;
    let filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (category) filter.category = category;
    const medicines = await Medicine.find(filter).sort({ name: 1 });
    res.json(medicines);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/medicines
const createMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json(medicine);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/medicines/:id
const updateMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    res.json(medicine);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// DELETE /api/medicines/:id
const deleteMedicine = async (req, res) => {
  try {
    await Medicine.findByIdAndDelete(req.params.id);
    res.json({ message: 'Medicine deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/medicines/low-stock
const getLowStock = async (req, res) => {
  try {
    const medicines = await Medicine.find({ $expr: { $lte: ['$quantity', '$minStockLevel'] } });
    res.json(medicines);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getMedicines, createMedicine, updateMedicine, deleteMedicine, getLowStock };
