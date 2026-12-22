const express = require('express');
const router = express.Router();
const c = require('../Controllers/ponselControllers');
const { verifyToken, requireRole } = require('../middlewares/auth');

// Semua endpoint /ponsel wajib login (Bearer token)
router.get('/', verifyToken, c.getAll);
router.get('/:id', verifyToken, c.getById);

// Pembelian dapat dilakukan oleh user maupun admin yang sudah login
router.post('/:id/beli', verifyToken, c.buy);

// Tambah, Edit, dan Hapus produk khusus Admin
router.post('/', verifyToken, requireRole('admin'), c.create);
router.put('/:id', verifyToken, requireRole('admin'), c.update);
router.delete('/:id', verifyToken, requireRole('admin'), c.remove);

module.exports = router;
