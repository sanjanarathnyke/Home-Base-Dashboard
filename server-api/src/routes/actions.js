const express = require('express');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { action } = req.body;

    if (!action || typeof action !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid action name' });
    }

    const actions = {
      install_nginx: 'Nginx installation triggered',
      restart_nginx: 'Nginx restart initiated',
      restart_ssh: 'SSH restart initiated',
      clear_cache: 'Cache clearing started',
    };

    if (!actions[action]) {
      return res.status(400).json({ error: `Unknown action: '${action}'` });
    }

    res.json({ success: true, message: actions[action] });
  } catch (error) {
    console.error('Error executing action:', error.message);
    res.status(500).json({ error: 'Failed to execute action' });
  }
});

module.exports = router;
