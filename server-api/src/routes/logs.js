const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { type = 'system' } = req.query;
    const validTypes = ['system', 'nginx', 'ssh', 'kernel'];

    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: `Invalid log type. Must be one of: ${validTypes.join(', ')}` });
    }

    const logs = [
      { timestamp: new Date().toISOString(), level: 'INFO', message: `System monitoring active` },
      { timestamp: new Date(Date.now() - 60000).toISOString(), level: 'INFO', message: `Fetching ${type} logs...` },
      { timestamp: new Date(Date.now() - 120000).toISOString(), level: 'WARN', message: `Disk usage above 80%` },
    ];

    res.json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error.message);
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

module.exports = router;
