require('dotenv').config();

const mongoose = require('mongoose');   // tambahkan di antara require lainnya
const express = require('express');
const cors = require('cors');
const logger = require('./middlewares/logger');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

// Impor rute sesuai topik tugas (toko ponsel & merek)
const authRoutes = require('./Routes/authRoutes');
const ponselRoutes = require('./Routes/ponselRoutes');
const merekponselRoutes = require('./Routes/merekponselRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware global ----------
app.use(logger);
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
}));
app.use(express.json());

// ---------- Route dasar ----------
app.get('/', (req, res) => {
  res.send('Server API Toko Ponsel & Merek Berjalan!');
});

// ---------- Route per modul ----------
app.use('/auth', authRoutes);
app.use('/ponsel', ponselRoutes);
app.use('/merekponsel', merekponselRoutes);

// ---------- Handler 404 dan error handler (paling bawah) ----------
app.use(notFoundHandler);
app.use(errorHandler);

// ---------- Koneksi Database MongoDB ----------
mongoose.connect(process.env.DB_URI)
  .then(() => {
    console.log('Terhubung ke MongoDB');
    app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Gagal terhubung:', err.message);
    process.exit(1);
  });