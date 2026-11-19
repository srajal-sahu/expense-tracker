const express = require('express');
const router = express.Router();
const {
  getSummaryStats,
  getCategoryStats,
  getMonthlyStats,
} = require('../controllers/statsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/summary', getSummaryStats);
router.get('/by-category', getCategoryStats);
router.get('/monthly', getMonthlyStats);

module.exports = router;
