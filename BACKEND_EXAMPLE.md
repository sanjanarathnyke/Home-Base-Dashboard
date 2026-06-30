# Backend API Example - Node.js/Express

This guide shows how to build the backend API for the Server Monitoring Dashboard.

## Quick Start with Node.js/Express

### 1. Create Backend Directory

```bash
mkdir server-api
cd server-api
npm init -y
npm install express cors dotenv
```

### 2. Create `server.js`

```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock Data (Replace with real system calls)
const getSystemStats = () => ({
  cpu: {
    usage: Math.random() * 100,
  },
  memory: {
    usage: Math.random() * 100,
    total: 16384, // MB
    used: Math.floor(Math.random() * 16384),
  },
  disk: {
    usage: Math.random() * 100,
  },
  uptime: process.uptime(),
  loadAverage: {
    one: (Math.random() * 4).toFixed(2),
    five: (Math.random() * 4).toFixed(2),
    fifteen: (Math.random() * 4).toFixed(2),
  },
});

const getServices = () => [
  { name: 'ssh', status: 'running', enabled: true, pid: 1234 },
  { name: 'nginx', status: 'running', enabled: true, pid: 5678 },
  { name: 'samba', status: 'stopped', enabled: false },
];

const getLogs = (type) => [
  { timestamp: new Date().toISOString(), level: 'INFO', message: 'System monitoring started' },
  { timestamp: new Date().toISOString(), level: 'INFO', message: `Fetching ${type} logs...` },
];

// Routes
app.get('/api/status', (req, res) => {
  res.json(getSystemStats());
});

app.get('/api/services', (req, res) => {
  res.json(getServices());
});

app.post('/api/service/restart', (req, res) => {
  const { service } = req.body;
  res.json({ success: true, message: `${service} restarted successfully` });
});

app.post('/api/action', (req, res) => {
  const { action } = req.body;
  res.json({ success: true, message: `Action '${action}' executed successfully` });
});

app.get('/api/logs', (req, res) => {
  const { type = 'system' } = req.query;
  res.json(getLogs(type));
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server Monitor API running at http://localhost:${PORT}`);
  console.log(`📊 Dashboard: http://localhost:3000`);
});
```

### 3. Create `.env`

```env
PORT=5000
NODE_ENV=development
```

### 4. Add NPM Script in `package.json`

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "node server.js"
  }
}
```

### 5. Run the Server

```bash
npm start
# Server running at http://localhost:5000
```

---

## Real Implementation with System Calls

For production, you'll need to call actual system commands. Here's an advanced example:

### Install Dependencies

```bash
npm install child_process
```

### System Stats Implementation

```javascript
const os = require('os');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

const getSystemStats = async () => {
  try {
    const cpus = os.cpus();
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;

    // Calculate CPU usage (simplified)
    let cpuUsage = 0;
    cpus.forEach((cpu) => {
      const total = Object.values(cpu.times).reduce((a, b) => a + b);
      const idle = cpu.times.idle;
      cpuUsage += ((total - idle) / total) * 100;
    });
    cpuUsage = cpuUsage / cpus.length;

    // Get disk usage
    let diskUsage = 0;
    try {
      const { stdout } = await execPromise('df -h / | tail -1 | awk \'{print $5}\'');
      diskUsage = parseInt(stdout);
    } catch (error) {
      diskUsage = 0;
    }

    return {
      cpu: {
        usage: cpuUsage.toFixed(1),
      },
      memory: {
        usage: ((usedMemory / totalMemory) * 100).toFixed(1),
        total: Math.floor(totalMemory / (1024 * 1024)),
        used: Math.floor(usedMemory / (1024 * 1024)),
      },
      disk: {
        usage: diskUsage,
      },
      uptime: os.uptime(),
      loadAverage: {
        one: os.loadavg()[0].toFixed(2),
        five: os.loadavg()[1].toFixed(2),
        fifteen: os.loadavg()[2].toFixed(2),
      },
    };
  } catch (error) {
    console.error('Error getting system stats:', error);
    return {
      cpu: { usage: 0 },
      memory: { usage: 0, total: 0, used: 0 },
      disk: { usage: 0 },
      uptime: 0,
      loadAverage: { one: 0, five: 0, fifteen: 0 },
    };
  }
};

const getServices = async () => {
  try {
    const services = ['ssh', 'nginx', 'samba'];
    const serviceList = [];

    for (const service of services) {
      try {
        const { stdout } = await execPromise(`systemctl status ${service}`);
        const isRunning = stdout.includes('active (running)');
        
        const { stdout: pidOutput } = await execPromise(`pgrep -f ${service}`);
        const pid = pidOutput.trim().split('\n')[0];

        serviceList.push({
          name: service,
          status: isRunning ? 'running' : 'stopped',
          enabled: true,
          pid: pid ? parseInt(pid) : undefined,
        });
      } catch (error) {
        serviceList.push({
          name: service,
          status: 'unknown',
          enabled: false,
        });
      }
    }

    return serviceList;
  } catch (error) {
    console.error('Error getting services:', error);
    return [];
  }
};

const restartService = async (serviceName) => {
  try {
    await execPromise(`sudo systemctl restart ${serviceName}`);
    return { success: true, message: `${serviceName} restarted successfully` };
  } catch (error) {
    return { success: false, message: `Failed to restart ${serviceName}` };
  }
};

const executeAction = async (action) => {
  const actions = {
    install_nginx: () => execPromise('sudo apt-get install -y nginx'),
    restart_nginx: () => execPromise('sudo systemctl restart nginx'),
    restart_ssh: () => execPromise('sudo systemctl restart ssh'),
    view_logs: () => execPromise('tail -20 /var/log/syslog'),
  };

  if (actions[action]) {
    try {
      await actions[action]();
      return { success: true, message: `Action '${action}' executed successfully` };
    } catch (error) {
      return { success: false, message: `Failed to execute action '${action}'` };
    }
  }

  return { success: false, message: `Unknown action '${action}'` };
};

const getLogs = async (type) => {
  const logFiles = {
    system: '/var/log/syslog',
    nginx: '/var/log/nginx/access.log',
    ssh: '/var/log/auth.log',
    kernel: '/var/log/kern.log',
  };

  const file = logFiles[type] || logFiles.system;

  try {
    const { stdout } = await execPromise(`tail -100 ${file}`);
    const lines = stdout.split('\n').filter((line) => line.trim());

    return lines.map((line) => ({
      timestamp: new Date().toISOString(),
      level: 'INFO',
      message: line,
    }));
  } catch (error) {
    return [
      {
        timestamp: new Date().toISOString(),
        level: 'ERROR',
        message: `Failed to fetch ${type} logs`,
      },
    ];
  }
};
```

---

## Docker Deployment

### Create `Dockerfile`

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

### Create `docker-compose.yml`

```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
```

### Run with Docker

```bash
docker-compose up -d
```

---

## Python/Flask Alternative

If you prefer Python:

### `requirements.txt`
```
Flask==2.3.0
Flask-CORS==4.0.0
psutil==5.9.0
```

### `app.py`
```python
from flask import Flask, jsonify, request
from flask_cors import CORS
import psutil
import os
import subprocess

app = Flask(__name__)
CORS(app)

@app.route('/api/status', methods=['GET'])
def get_status():
    cpu_percent = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage('/')
    uptime = int(os.popen('uptime -p').read().strip().count('day') * 86400)
    
    load_avg = os.getloadavg()
    
    return jsonify({
        'cpu': {'usage': cpu_percent},
        'memory': {
            'usage': memory.percent,
            'total': int(memory.total / (1024**3)),
            'used': int(memory.used / (1024**3)),
        },
        'disk': {'usage': disk.percent},
        'uptime': uptime,
        'loadAverage': {
            'one': round(load_avg[0], 2),
            'five': round(load_avg[1], 2),
            'fifteen': round(load_avg[2], 2),
        },
    })

@app.route('/api/services', methods=['GET'])
def get_services():
    services = ['ssh', 'nginx', 'samba']
    result = []
    
    for service in services:
        try:
            status = subprocess.check_output(
                ['systemctl', 'is-active', service],
                universal_newlines=True
            ).strip()
            result.append({
                'name': service,
                'status': 'running' if status == 'active' else 'stopped',
                'enabled': True,
            })
        except:
            result.append({
                'name': service,
                'status': 'unknown',
                'enabled': False,
            })
    
    return jsonify(result)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
```

---

## Security Considerations

1. **Use HTTPS in Production**
   ```javascript
   const https = require('https');
   const fs = require('fs');
   
   const options = {
     key: fs.readFileSync('private-key.pem'),
     cert: fs.readFileSync('certificate.pem'),
   };
   
   https.createServer(options, app).listen(5000);
   ```

2. **Add Authentication**
   ```javascript
   const jwt = require('jsonwebtoken');
   
   app.use((req, res, next) => {
     const token = req.headers.authorization?.split(' ')[1];
     if (!token) return res.status(401).json({ error: 'Unauthorized' });
     
     try {
       jwt.verify(token, process.env.JWT_SECRET);
       next();
     } catch (error) {
       res.status(401).json({ error: 'Invalid token' });
     }
   });
   ```

3. **Rate Limiting**
   ```javascript
   const rateLimit = require('express-rate-limit');
   
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 100,
   });
   
   app.use(limiter);
   ```

4. **Input Validation**
   ```javascript
   app.post('/api/service/restart', (req, res) => {
     const { service } = req.body;
     
     if (!service || !/^[a-z0-9-]+$/.test(service)) {
       return res.status(400).json({ error: 'Invalid service name' });
     }
     
     // Safe to execute
   });
   ```

---

## Deployment Options

### Heroku
```bash
git push heroku main
```

### DigitalOcean App Platform
- Connect GitHub repo
- Set environment variables
- Deploy

### AWS Lambda + API Gateway
- Package as serverless function
- Use AWS SDK for system calls
- API Gateway for HTTP endpoints

### Self-hosted (Systemd)

Create `/etc/systemd/system/server-api.service`:
```ini
[Unit]
Description=Server Monitor API
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/server-api
ExecStart=/usr/bin/node server.js
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable server-api
sudo systemctl start server-api
```

---

## Testing the API

```bash
# Test status endpoint
curl http://localhost:5000/api/status

# Test services endpoint
curl http://localhost:5000/api/services

# Test action endpoint
curl -X POST http://localhost:5000/api/action \
  -H "Content-Type: application/json" \
  -d '{"action":"install_nginx"}'
```

---

## Next Steps

1. Choose your backend framework
2. Implement real system calls
3. Add authentication
4. Deploy both frontend and backend
5. Configure dashboard with API URL

Good luck! 🚀
