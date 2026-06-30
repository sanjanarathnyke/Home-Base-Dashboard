const express = require('express');
const router = express.Router();
const os = require('os');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

const SERVICE_LIST = [
  { name: 'ssh', systemd: 'ssh' },
  { name: 'nginx', systemd: 'nginx' },
  { name: 'smbd', systemd: 'smbd' },
];

function formatServiceName(name) {
  if (name === 'smbd') return 'samba';
  return name;
}

async function getServicesLinux() {
  const results = [];

  for (const service of SERVICE_LIST) {
    try {
      const { stdout } = await execAsync(`systemctl is-active ${service.systemd}`);
      const isActive = stdout.trim() === 'active';

      let pid = null;
      try {
        const { stdout: pidOut } = await execAsync(`systemctl show --property MainPID ${service.systemd}`);
        const match = pidOut.match(/^MainPID=(\d+)$/m);
        if (match && match[1] !== '0') pid = parseInt(match[1]);
      } catch {}

      let enabled = false;
      try {
        const { stdout: enabledOut } = await execAsync(`systemctl is-enabled ${service.systemd}`);
        enabled = enabledOut.trim() === 'enabled';
      } catch {}

      results.push({
        name: formatServiceName(service.name),
        status: isActive ? 'running' : 'stopped',
        enabled,
        pid: pid || undefined,
      });
    } catch {
      results.push({
        name: formatServiceName(service.name),
        status: 'stopped',
        enabled: false,
      });
    }
  }

  return results;
}

function getServicesMock() {
  return [
    { name: 'ssh', status: 'running', enabled: true, pid: 1234 },
    { name: 'nginx', status: 'running', enabled: true, pid: 5678 },
    { name: 'samba', status: 'running', enabled: true, pid: 1107 },
  ];
}

router.get('/', async (req, res) => {
  try {
    const services = os.platform() === 'linux'
      ? await getServicesLinux()
      : getServicesMock();
    res.json(services);
  } catch (error) {
    console.error('Error fetching services:', error.message);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

module.exports = router;
