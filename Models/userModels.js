const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  namaLengkap: {
    type: String,
    required: [true, 'namaLengkap wajib diisi'],
    trim: true,
    minlength: [3, 'namaLengkap minimal 3 karakter'],
  },
  email: {
    type: String,
    required: [true, 'email wajib diisi'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  noHp: {
    type: String,
    trim: true,
    default: '',
  },
  alamat: {
    jalan: { type: String, trim: true, default: '' },
    kota: { type: String, trim: true, default: '' },
    provinsi: { type: String, trim: true, default: '' },
    kodePos: { type: String, trim: true, default: '' },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
