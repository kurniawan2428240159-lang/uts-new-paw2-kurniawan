const User = require('../Models/userModels');
const { hashPassword, verifyPassword, signToken } = require('../middlewares/auth');

function sanitizeUser(user) {
  return {
    id: user._id,
    namaLengkap: user.namaLengkap,
    email: user.email,
    role: user.role,
    noHp: user.noHp,
    alamat: user.alamat || { jalan: '', kota: '', provinsi: '', kodePos: '' },
    createdAt: user.createdAt,
  };
}

exports.register = async (req, res) => {
  try {
    const { namaLengkap, email, password, role, noHp, alamat } = req.body || {};

    if (!namaLengkap || String(namaLengkap).trim().length < 3) {
      return res.status(400).json({ message: 'Nama lengkap wajib diisi (minimal 3 karakter).' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Format email tidak valid.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ message: 'Password minimal 6 karakter.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }

    const user = await User.create({
      namaLengkap: String(namaLengkap).trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(String(password)),
      role: role === 'admin' ? 'admin' : 'user',
      noHp: String(noHp || '').trim(),
      alamat: {
        jalan: String(alamat?.jalan || '').trim(),
        kota: String(alamat?.kota || '').trim(),
        provinsi: String(alamat?.provinsi || '').trim(),
        kodePos: String(alamat?.kodePos || '').trim(),
      },
    });

    const token = signToken({
      id: user._id.toString(),
      email: user.email,
      namaLengkap: user.namaLengkap,
      role: user.role,
    });

    res.status(201).json({
      message: 'Registrasi berhasil',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    const token = signToken({
      id: user._id.toString(),
      email: user.email,
      namaLengkap: user.namaLengkap,
      role: user.role,
    });

    res.json({
      message: 'Login berhasil',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.me = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User tidak ditemukan.' });
  }
  res.json({ user: sanitizeUser(user) });
};
