const express = require('express');
const router = express.Router();
const os = require('os');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

const SERVICE_MAP = {
  ssh: 'ssh',
  nginx: 'nginx',
  samba: 'smbd',
};

router.post('/', async (req, res) => {
  try {
    const { service } = req.body;

    if (!service || !/^[a-z0-9-]+$/.test(service)) {
      return res.status(400).json({ error: 'Invalid service name' });
    }

    const systemdName = SERVICE_MAP[service] || service;

    if (os.platform() === 'linux') {
      await execAsync(`sudo systemctl restart ${systemdName}`);
    }

    console.log(`Service restarted: ${service}`);
    res.json({ success: true, message: `${service} restarted successfully` });
  } catch (error) {
    console.error('Error restarting service:', error.message);
    res.status(500).json({ success: false, message: `Failed to restart service` });
  }
});

module.exports = router;
