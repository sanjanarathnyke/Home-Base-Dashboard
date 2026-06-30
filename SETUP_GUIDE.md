# Server Monitoring Dashboard - Complete Setup Guide

Complete step-by-step guide to get the dashboard up and running.

## 🎯 Overview

This guide covers:
1. Frontend setup (Next.js Dashboard)
2. Backend setup (REST API)
3. Configuration
4. Deployment
5. Troubleshooting

## Part 1: Frontend Setup

### Step 1.1: Clone or Download

```bash
# If you downloaded a ZIP:
unzip server-monitoring-dashboard.zip
cd server-monitoring-dashboard

# If cloning from Git:
git clone <repo-url>
cd server-monitoring-dashboard
```

### Step 1.2: Install Dependencies

```bash
# Using pnpm (recommended)
pnpm install

# Or using npm
npm install

# Or using yarn
yarn install
```

### Step 1.3: Configure API Endpoint

Create `.env.local` in the project root:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set your API URL:

```env
# For local development:
NEXT_PUBLIC_API_URL=http://localhost:5000

# For remote server:
# NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# For specific IP:
# NEXT_PUBLIC_API_URL=http://192.168.1.100:5000
```

### Step 1.4: Start Development Server

```bash
pnpm dev
# Frontend available at http://localhost:3000
```

---

## Part 2: Backend Setup

### Option A: Use Node.js/Express (Recommended for Beginners)

#### Step 2A.1: Create Backend Directory

```bash
mkdir server-api
cd server-api
npm init -y
npm install express cors dotenv
```

#### Step 2A.2: Copy Example Server

Create `server.js` with the code from `BACKEND_EXAMPLE.md` or use this quick mock version:

```javascript
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Mock endpoint
app.get('/api/status', (req, res) => {
  res.json({
    cpu: { usage: 45.2 },
    memory: { usage: 62.1, total: 16384, used: 10000 },
    disk: { usage: 73.5 },
    uptime: 432000,
    loadAverage: { one: 1.23, five: 1.45, fifteen: 1.67 }
  });
});

app.get('/api/services', (req, res) => {
  res.json([
    { name: 'ssh', status: 'running', enabled: true, pid: 1234 },
    { name: 'nginx', status: 'running', enabled: true, pid: 5678 },
  ]);
});

app.post('/api/service/restart', (req, res) => {
  res.json({ success: true, message: 'Service restarted' });
});

app.post('/api/action', (req, res) => {
  res.json({ success: true, message: 'Action executed' });
});

app.get('/api/logs', (req, res) => {
  res.json([
    { timestamp: new Date().toISOString(), level: 'INFO', message: 'System started' }
  ]);
});

app.listen(5000, () => console.log('API running on http://localhost:5000'));
```

#### Step 2A.3: Start Backend

```bash
node server.js
# API available at http://localhost:5000
```

### Option B: Use Python/Flask

See `BACKEND_EXAMPLE.md` for complete Flask implementation.

```bash
pip install flask flask-cors psutil
python app.py
```

### Option C: Use Bash Shell (Simple Mock)

```bash
#!/bin/bash

# Simple HTTP server for API mocking
while true; do
  {
    echo -ne "HTTP/1.1 200 OK\r\n"
    echo -ne "Content-Type: application/json\r\n"
    echo -ne "Access-Control-Allow-Origin: *\r\n"
    echo -ne "\r\n"
    echo '{"cpu":{"usage":45.2}}'
  } | nc -l -p 5000 -q 1
done
```

---

## Part 3: Verify Everything Works

### Step 3.1: Test API Endpoints

```bash
# Test status endpoint
curl http://localhost:5000/api/status

# Test services endpoint
curl http://localhost:5000/api/services

# Expected output: JSON with system metrics
```

### Step 3.2: Test Frontend

1. Open browser: `http://localhost:3000`
2. You should see the dashboard with real data
3. Navigate between pages using the sidebar
4. Click "Restart Service" or "Execute Action" to test interactions

### Step 3.3: Check Browser Console

Press `F12` to open DevTools:
- Look for any errors in Console tab
- Check Network tab for API calls
- Verify API responses are correct

---

## Part 4: Deploying Frontend to Vercel

### Step 4.1: Connect GitHub Repository

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo-url>
git push -u origin main
```

### Step 4.2: Import in Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Select your GitHub repository
4. Click "Import"

### Step 4.3: Set Environment Variables

1. In Vercel Dashboard, go to Settings → Environment Variables
2. Add: `NEXT_PUBLIC_API_URL`
3. Set value to your backend URL (e.g., `https://api.yourdomain.com`)
4. Click "Save"

### Step 4.4: Deploy

Click "Deploy" - Vercel will build and deploy automatically.

Your dashboard is now live! 🎉

---

## Part 5: Deploying Backend

### Option A: Deploy Backend to Heroku

```bash
cd server-api

# Create Heroku account at heroku.com
heroku login
heroku create your-app-name
git push heroku main
```

Set environment variables:
```bash
heroku config:set NODE_ENV=production
```

Backend URL: `https://your-app-name.herokuapp.com`

### Option B: Deploy Backend to DigitalOcean

1. Create Droplet (Ubuntu 22.04)
2. SSH into server:
   ```bash
   ssh root@your_server_ip
   ```

3. Install Node.js:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. Clone backend repo:
   ```bash
   git clone <your-backend-repo>
   cd server-api
   npm install
   ```

5. Use PM2 to keep it running:
   ```bash
   sudo npm install -g pm2
   pm2 start server.js
   pm2 startup
   pm2 save
   ```

6. Set up Nginx reverse proxy:
   ```bash
   sudo apt-get install -y nginx
   ```

   Edit `/etc/nginx/sites-available/default`:
   ```nginx
   server {
     listen 80;
     server_name your.domain.com;

     location / {
       proxy_pass http://localhost:5000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
     }
   }
   ```

   Restart Nginx:
   ```bash
   sudo systemctl restart nginx
   ```

7. Set up SSL with Let's Encrypt:
   ```bash
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your.domain.com
   ```

Backend URL: `https://your.domain.com`

### Option C: Docker Deployment

1. Create `Dockerfile`:
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY . .
   RUN npm ci
   EXPOSE 5000
   CMD ["node", "server.js"]
   ```

2. Build image:
   ```bash
   docker build -t server-api:latest .
   ```

3. Run container:
   ```bash
   docker run -d -p 5000:5000 server-api:latest
   ```

---

## Part 6: Configuration Examples

### Example 1: Local Development

**Frontend**: http://localhost:3000
**Backend**: http://localhost:5000

`.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Example 2: Production on DigitalOcean

**Frontend**: https://dashboard.yourdomain.com (Vercel)
**Backend**: https://api.yourdomain.com (DigitalOcean)

`.env.local` (Vercel):
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Example 3: Self-Hosted

**Frontend**: https://yourdomain.com
**Backend**: https://yourdomain.com/api

Add Nginx reverse proxy:
```nginx
server {
  listen 443 ssl;
  server_name yourdomain.com;

  # Frontend
  location / {
    proxy_pass http://localhost:3000;
  }

  # API
  location /api/ {
    proxy_pass http://localhost:5000/api/;
  }
}
```

---

## Part 7: Troubleshooting

### Frontend shows "Connection Error"

**Cause**: API URL is incorrect or backend is not running

**Solutions**:
1. Check `.env.local` has correct API URL
2. Verify backend server is running: `curl http://localhost:5000/api/status`
3. Check CORS is enabled on backend
4. Look at browser console (F12) for specific error

### Services page shows "Error Loading Services"

**Cause**: API `/api/services` endpoint not returning correct data

**Solutions**:
1. Test endpoint: `curl http://localhost:5000/api/services`
2. Verify JSON format matches schema in `lib/api.ts`
3. Check backend logs for errors

### Logs show "undefined%" for metrics

**Cause**: API not returning expected data format

**Solutions**:
1. Compare API response with expected schema
2. Check `lib/api.ts` for data shape expectations
3. Verify backend is sending proper JSON

### Port 3000 or 5000 already in use

```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 pnpm dev
```

### CORS Error

**Frontend error**: "Access to XMLHttpRequest has been blocked by CORS policy"

**Solutions**:

1. Add CORS headers to backend (Express):
   ```javascript
   app.use(cors({
     origin: 'http://localhost:3000',
     credentials: true
   }));
   ```

2. Or allow all origins (development only):
   ```javascript
   app.use(cors());
   ```

### Environmental Variable Not Loading

**Solution**: Restart dev server after changing `.env.local`:
```bash
# Stop: Ctrl+C
# Restart:
pnpm dev
```

---

## Part 8: Performance Optimization

### Frontend Optimization

1. Enable compression:
   ```javascript
   // next.config.js
   module.exports = {
     compress: true,
   };
   ```

2. Optimize images (if added later)

3. Enable caching:
   ```javascript
   // In routes
   export const revalidate = 60; // 60 seconds
   ```

### Backend Optimization

1. Add response caching:
   ```javascript
   app.get('/api/status', (req, res) => {
     res.set('Cache-Control', 'public, max-age=5');
     res.json(getStatus());
   });
   ```

2. Use database for services instead of shell calls

3. Implement connection pooling for database

---

## Part 9: Security Checklist

- [ ] Use HTTPS in production
- [ ] Add authentication to API
- [ ] Implement rate limiting
- [ ] Validate all inputs
- [ ] Use environment variables for secrets
- [ ] Enable CORS for specific domains
- [ ] Keep dependencies updated
- [ ] Add API error logging
- [ ] Monitor API response times
- [ ] Backup critical data

---

## Part 10: Next Steps

1. ✅ Get frontend and backend running locally
2. ✅ Verify data is displaying correctly
3. ✅ Deploy backend to production server
4. ✅ Deploy frontend to Vercel
5. ✅ Update frontend environment variables
6. ✅ Add authentication (optional)
7. ✅ Monitor performance
8. ✅ Set up alerts (optional)

---

## Getting Help

- Check README.md for API specifications
- Review BACKEND_EXAMPLE.md for implementation examples
- Check browser console (F12) for errors
- Review API logs: `curl -v http://localhost:5000/api/status`

---

Happy monitoring! 🚀

**Questions?** Create an issue or reach out to the development team.
