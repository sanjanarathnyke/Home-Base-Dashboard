const express = require('express');
const router = express.Router();
const { getSystemStats } = require('../utils/system-stats');

router.get('/', async (req, res) => {
  try {
    const stats = await getSystemStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching system stats:', error.message);
    res.status(500).json({ error: 'Failed to fetch system stats' });
  }
});

module.exports = router;
