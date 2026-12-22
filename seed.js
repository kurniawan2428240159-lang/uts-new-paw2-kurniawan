require('dotenv').config();
const mongoose = require('mongoose');
const Ponsel = require('./Models/ponselModels');
const Merekponsel = require('./Models/merekponselModels');
const User = require('./Models/userModels');
const { hashPassword } = require('./middlewares/auth');

const seedMerek = [
  { nama: 'Samsung', negaraAsal: 'Korea Selatan' },
  { nama: 'Apple', negaraAsal: 'Amerika Serikat' },
  { nama: 'Xiaomi', negaraAsal: 'Tiongkok' },
  { nama: 'OPPO', negaraAsal: 'Tiongkok' },
  { nama: 'Vivo', negaraAsal: 'Tiongkok' },
];

const seedProduk = [
  {
    nama: 'Galaxy S24 Ultra 5G',
    merk: 'Samsung',
    spesifikasi: { ram: '12 GB', penyimpanan: '256 GB', warna: 'Titanium Gray' },
    harga: 21999000,
    stok: 12,
  },
  {
    nama: 'iPhone 15 Pro',
    merk: 'Apple',
    spesifikasi: { ram: '8 GB', penyimpanan: '256 GB', warna: 'Natural Titanium' },
    harga: 20999000,
    stok: 8,
  },
  {
    nama: 'Redmi Note 13 Pro 5G',
    merk: 'Xiaomi',
    spesifikasi: { ram: '8 GB', penyimpanan: '256 GB', warna: 'Midnight Black' },
    harga: 4399000,
    stok: 25,
  },
  {
    nama: 'OPPO Reno 11 5G',
    merk: 'OPPO',
    spesifikasi: { ram: '8 GB', penyimpanan: '256 GB', warna: 'Wave Green' },
    harga: 5999000,
    stok: 15,
  },
  {
    nama: 'Vivo V30 5G',
    merk: 'Vivo',
    spesifikasi: { ram: '12 GB', penyimpanan: '512 GB', warna: 'Equatorial Green' },
    harga: 6999000,
    stok: 10,
  },
];

const seedUsers = [
  {
    namaLengkap: 'Administrator PAW2',
    email: 'admin@paw2.id',
    passwordHash: hashPassword('admin123'),
    role: 'admin',
    noHp: '081234567890',
    alamat: {
      jalan: 'Jl. Kampus No. 1',
      kota: 'Palembang',
      provinsi: 'Sumatera Selatan',
      kodePos: '30113',
    },
  },
  {
    namaLengkap: 'User Demo',
    email: 'user@paw2.id',
    passwordHash: hashPassword('user123'),
    role: 'user',
    noHp: '082233445566',
    alamat: {
      jalan: 'Jl. Merdeka No. 10',
      kota: 'Palembang',
      provinsi: 'Sumatera Selatan',
      kodePos: '30121',
    },
  },
];

async function runSeed() {
  const uri = process.env.DB_URI || 'mongodb://localhost:27017/paw2';
  await mongoose.connect(uri);
  console.log('Terhubung ke MongoDB:', uri);

  for (const u of seedUsers) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      await User.create(u);
      console.log(`Inserted user: ${u.email} (${u.role})`);
    } else {
      console.log(`User ${u.email} sudah ada, dilewati.`);
    }
  }

  const merekCount = await Merekponsel.countDocuments();
  if (merekCount === 0) {
    await Merekponsel.insertMany(seedMerek);
    console.log(`Inserted ${seedMerek.length} merekponsels`);
  } else {
    console.log(`merekponsels sudah berisi ${merekCount} data, dilewati.`);
  }

  const ponselCount = await Ponsel.countDocuments();
  if (ponselCount === 0) {
    await Ponsel.insertMany(seedProduk);
    console.log(`Inserted ${seedProduk.length} ponsels`);
  } else {
    console.log(`ponsels sudah berisi ${ponselCount} data, dilewati.`);
  }

  await mongoose.disconnect();
  console.log('Selesai.');
}

runSeed().catch((err) => {
  console.error('Gagal seed:', err.message);
  process.exit(1);
});
