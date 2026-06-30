module.exports = {
  apps: [
    {
      // ── Backend API (Express on port 5001) ──────────────────────────────
      name: 'homebase-api',
      script: 'server.js',
      cwd: './server-api',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'production',
        PORT: 5001,
      },
    },
    {
      // ── Frontend (Next.js on port 3000) ─────────────────────────────────
      name: 'homebase-frontend',
      script: 'node_modules/.bin/next',
      args: 'start -H 0.0.0.0 -p 3000',
      cwd: './',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'production',
        NEXT_PUBLIC_API_URL: 'http://192.168.8.123:5001',
      },
    },
  ],
};
