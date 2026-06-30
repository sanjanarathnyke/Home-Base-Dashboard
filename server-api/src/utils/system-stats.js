const si = require('systeminformation');
const os = require('os');

async function getCPUUsage() {
  const load = await si.currentLoad();
  return { usage: parseFloat(load.currentLoad.toFixed(1)) };
}

async function getMemoryUsage() {
  const mem = await si.mem();
  const totalMB = Math.floor(mem.total / (1024 * 1024));
  const usedMB = Math.floor(mem.used / (1024 * 1024));
  const usage = parseFloat(((usedMB / totalMB) * 100).toFixed(1));
  return { usage, total: totalMB, used: usedMB };
}

async function getDiskUsage() {
  const fsSize = await si.fsSize();
  const root = fsSize.find(d => d.mount === '/' || d.mount === 'C:') || fsSize[0];
  if (!root) return { usage: 0, total: 0, used: 0 };
  const totalGB = Math.floor(root.size / (1024 * 1024 * 1024));
  const usedGB = Math.floor(root.used / (1024 * 1024 * 1024));
  const usage = parseFloat(root.use.toFixed(1));
  return { usage, total: totalGB, used: usedGB };
}

async function getUptime() {
  return os.uptime();
}

async function getLoadAverage() {
  return os.loadavg();
}

async function getSystemStats() {
  const [cpu, memory, disk, uptime, loadAvg] = await Promise.all([
    getCPUUsage(),
    getMemoryUsage(),
    getDiskUsage(),
    getUptime(),
    getLoadAverage(),
  ]);

  return {
    cpu,
    memory,
    disk,
    uptime,
    loadAverage: {
      one: parseFloat(loadAvg[0].toFixed(2)),
      five: parseFloat(loadAvg[1].toFixed(2)),
      fifteen: parseFloat(loadAvg[2].toFixed(2)),
    },
  };
}

module.exports = { getSystemStats, getCPUUsage, getMemoryUsage, getDiskUsage, getUptime, getLoadAverage };
