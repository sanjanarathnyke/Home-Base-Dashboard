const express = require('express');
const cors = require('cors');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/status', require('./src/routes/status'));
app.use('/api/services', require('./src/routes/services'));
app.use('/api/service/restart', require('./src/routes/service-restart'));
app.use('/api/action', require('./src/routes/actions'));
app.use('/api/logs', require('./src/routes/logs'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.listen(PORT, () => {
  console.log(`Server Monitor API running at http://localhost:${PORT}`);
  console.log(`Dashboard: http://localhost:3000`);
});
