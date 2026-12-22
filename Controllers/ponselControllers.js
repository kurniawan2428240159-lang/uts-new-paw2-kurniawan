const PonselModel = require('../models/ponselModels');
const { errorHttp } = require('../middlewares/errorHandler');

exports.update = async (req, res) => {
  const data = await PonselModel.findByIdAndUpdate(
    req.params.id,
    req.body,
    { returnDocument: 'after', runValidators: true }
  );
  if (!data) throw errorHttp(404, 'Data tidak ditemukan');
  res.json(data);
};

exports.remove = async (req, res) => {
  const data = await PonselModel.findByIdAndDelete(req.params.id);
  if (!data) throw errorHttp(404, 'Data tidak ditemukan');
  res.status(204).send();
};

exports.create = async (req, res) => {
  try {
    const ponsel = await PonselModel.create(req.body);
    res.status(201).json(ponsel);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAll = async (req, res) => {
  const data = await PonselModel.find();
  res.json(data);
};

exports.getById = async (req, res) => {
  const data = await PonselModel.findById(req.params.id);
  if (!data) throw errorHttp(404, 'Data tidak ditemukan');
  res.json(data);
};

exports.buy = async (req, res) => {
  const jumlah = Number(req.body?.jumlah ?? 1);
  if (!Number.isInteger(jumlah) || jumlah <= 0) {
    throw errorHttp(400, 'Jumlah pembelian harus berupa bilangan bulat minimal 1');
  }

  const updated = await PonselModel.findOneAndUpdate(
    { _id: req.params.id, stok: { $gte: jumlah } },
    { $inc: { stok: -jumlah } },
    { returnDocument: 'after' }
  );

  if (!updated) {
    const exists = await PonselModel.findById(req.params.id);
    if (!exists) throw errorHttp(404, 'Produk tidak ditemukan');
    throw errorHttp(400, `Stok tidak mencukupi (tersisa ${exists.stok})`);
  }

  res.json({
    message: `Berhasil membeli ${jumlah}x ${updated.nama}`,
    totalHarga: updated.harga * jumlah,
    jumlah,
    produk: updated,
  });
};