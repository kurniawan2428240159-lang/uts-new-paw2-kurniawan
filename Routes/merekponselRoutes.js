const express = require('express');
const router = express.Router();
const merekponselController = require('../Controllers/merekponselControllers');
const { verifyToken, requireRole } = require('../middlewares/auth');

router.get('/', verifyToken, merekponselController.getAll);
// Tambah & Edit merek khusus Admin
router.post('/', verifyToken, requireRole('admin'), merekponselController.create);
router.put('/:id', verifyToken, requireRole('admin'), merekponselController.update);

module.exports = router;
