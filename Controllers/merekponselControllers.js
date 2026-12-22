const Merekponsel = require('../models/merekponselModels');

exports.create = async (req, res) => {
  try {
    const merek = await Merekponsel.create(req.body);
    res.status(201).json(merek);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAll = async (req, res) => {
  res.json(await Merekponsel.find());
};

exports.update = async (req, res) => {
  try {
    const data = await Merekponsel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: 'after', runValidators: true }
    );
    if (!data) {
      return res.status(404).json({ message: 'Merek tidak ditemukan' });
    }
    res.json(data);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};