# Server Monitoring & Control Dashboard

A modern, responsive frontend dashboard for monitoring and controlling Linux servers. Built with Next.js, TypeScript, and Tailwind CSS.

![Dashboard Preview](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-0ea5e9?style=flat-square&logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## Features

✨ **Real-time Monitoring**
- Live CPU, RAM, and disk usage metrics
- System uptime and load average tracking
- Auto-refreshing data (5-second intervals)

🎛️ **Service Management**
- View service status (running/stopped)
- Restart services with one click
- Auto-start configuration display

⚡ **Safe Server Actions**
- Install Nginx
- Restart services (Nginx, SSH)
- View system logs
- Confirmation dialogs for safety

📊 **System Logs Viewer**
- Terminal-style log display
- Multiple log types (system, nginx, ssh, kernel)
- Auto-refresh capability
- Color-coded log levels

🎨 **Modern UI**
- Dark mode design (DevOps aesthetic)
- Responsive layout (mobile-friendly)
- Professional card-based interface
- Smooth animations and transitions
- Loading states and error handling

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **HTTP Client**: Fetch API (Browser native)
- **State Management**: SWR (for data fetching & caching)
- **Icons**: Lucide React
- **Package Manager**: pnpm

## Project Structure

```
├── app/
│   ├── dashboard/
│   │   ├── layout.tsx          # Dashboard layout with sidebar
│   │   ├── page.tsx            # Main dashboard page
│   │   ├── services/
│   │   │   └── page.tsx        # Services management page
│   │   ├── actions/
│   │   │   └── page.tsx        # Server actions page
│   │   └── logs/
│   │       └── page.tsx        # System logs viewer
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home (redirects to dashboard)
│   └── globals.css             # Theme & global styles
├── components/
│   ├── sidebar.tsx             # Navigation sidebar
│   ├── metric-card.tsx         # Metric display component
│   ├── progress-bar.tsx        # Usage progress indicator
│   └── status-badge.tsx        # Service status badge
├── lib/
│   └── api.ts                  # API client & types
├── .env.example                # Environment variables template
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+ (with npm)
- PM2 (for running in the background)

### Installation

1. **Clone or download the project**
   ```bash
   cd server-monitoring-dashboard
   ```

2. **Install frontend dependencies & build**
   ```bash
   npm install
   npm run build
   ```

3. **Install backend dependencies**
   ```bash
   cd server-api
   npm install
   cd ..
   ```

### Running the Application

**Option 1: Production (Recommended)**
Start both the frontend and backend using PM2:
```bash
pm2 start ecosystem.config.js
pm2 save
```
The dashboard will be available at port `3000` and the backend at port `5001`.

**Option 2: Development / Manual Start**
Run the frontend and backend manually in separate terminals:
```bash
# Terminal 1 - Frontend
npm run start

# Terminal 2 - Backend
cd server-api
npm start
```

## Pages Overview

### 📊 Dashboard
![Dashboard Overview](/public/dashboard-image.png)

Main monitoring page showing:
- Real-time system metrics (CPU, memory, disk, uptime)
- Load average (1, 5, 15 minutes)
- Usage progress bars with color warnings
- Auto-refresh indicator

### 🔧 Services
![Services Overview](/public/service-image.png)

Service management interface:
- List of monitored services (SSH, Nginx, Samba, etc.)
- Current service status (running/stopped)
- Auto-start configuration
- One-click restart button
- Real-time status updates

### ⚡ Actions
Safe server control panel:
- Install Nginx
- Restart services
- View system logs
- Action result notifications
- Warning about action implications

### 📋 Logs
Live log viewer:
- Multiple log type selection
- Terminal-style display with color coding
- Auto-refresh toggle
- Scrollable log viewer
- Error level indicators

## API Integration

This dashboard connects to a backend API. Required endpoints:

### GET /api/status
Returns system metrics.

**Response:**
```json
{
  "cpu": { "usage": 45.2 },
  "memory": { "usage": 62.1, "total": 16384, "used": 10000 },
  "disk": { "usage": 73.5 },
  "uptime": 432000,
  "loadAverage": { "one": 1.23, "five": 1.45, "fifteen": 1.67 }
}
```

### GET /api/services
Returns list of monitored services.

**Response:**
```json
[
  { "name": "ssh", "status": "running", "enabled": true, "pid": 1234 },
  { "name": "nginx", "status": "running", "enabled": true, "pid": 5678 },
  { "name": "samba", "status": "stopped", "enabled": false }
]
```

### POST /api/service/restart
Restart a service.

**Request:**
```json
{ "service": "nginx" }
```

**Response:**
```json
{ "success": true, "message": "Service restarted successfully" }
```

### POST /api/action
Execute a server action.

**Request:**
```json
{ "action": "install_nginx" }
```

**Response:**
```json
{ "success": true, "message": "Nginx installed successfully" }
```

### GET /api/logs
Fetch system logs.

**Query Parameters:**
- `type`: Log type (system, nginx, ssh, kernel)
- `lines`: Number of log lines (default: 100)

**Response:**
```json
[
  { "timestamp": "2024-01-15 10:30:45", "level": "INFO", "message": "System started" },
  { "timestamp": "2024-01-15 10:30:50", "level": "ERROR", "message": "Connection failed" }
]
```

## Environment Variables

By default, the frontend expects the backend API to be running on port `5001`. You can configure this in a `.env.local` file in the project root:

```env
# Server API Base URL (defaults to port 5001)
NEXT_PUBLIC_API_URL=http://localhost:5001
```

## Customization

### Theme Colors

Edit `/app/globals.css` to customize the color scheme:

```css
--background: oklch(0.10 0 0);          /* Dark background */
--foreground: oklch(0.95 0.01 260);     /* Light text */
--primary: oklch(0.65 0.25 260);        /* Blue accent */
--destructive: oklch(0.63 0.25 15);     /* Red for errors */
```

### Metrics & Polling

Adjust auto-refresh intervals in each page:

```typescript
const { data, error, isLoading } = useSWR(url, fetcher, {
  refreshInterval: 5000,  // 5 seconds
  dedupingInterval: 2000, // 2 seconds
});
```

### Add Custom Actions

Edit `/app/actions/page.tsx`:

```typescript
const actions: ActionItem[] = [
  {
    id: 'your_action',
    label: 'Your Action',
    icon: YourIcon,
    description: 'Description',
  },
  // ... more actions
];
```

## Mobile Responsiveness

The dashboard is fully responsive:
- **Mobile**: Sidebar toggles with floating button
- **Tablet**: Adjusted grid layouts
- **Desktop**: Full sidebar + main content

## Performance Optimizations

- ✅ Server-side rendering where possible
- ✅ SWR caching and deduplication
- ✅ Loading states & skeletons
- ✅ Optimized re-renders
- ✅ CSS-in-JS for minimal bundle

## Error Handling

The dashboard includes comprehensive error handling:
- API connection failures
- Service unavailability
- Invalid responses
- User-friendly error messages
- Retry mechanisms

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment

### Deploy to Vercel

```bash
vercel deploy
```

Set environment variable in Vercel dashboard:
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Deploy to Other Platforms

1. Build the project:
   ```bash
   pnpm build
   ```

2. Start production server:
   ```bash
   pnpm start
   ```

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN pnpm install
RUN pnpm build
EXPOSE 3000
CMD ["pnpm", "start"]
```

## Building Your Backend API

The dashboard expects a REST API. You can build the backend in:
- **Node.js** (Express, Fastify)
- **Python** (Flask, FastAPI)
- **Go** (Gin, Echo)
- **Bash** (Shell scripts with HTTP server)

Key requirements:
- Endpoints match the API specification above
- CORS enabled for cross-origin requests
- Proper error handling and status codes
- Authentication (optional, can be added)

## Troubleshooting

### "Connection Error" Message
- Verify `NEXT_PUBLIC_API_URL` is correct
- Check backend server is running
- Ensure CORS is enabled on backend

### Services Not Loading
- Check API `/services` endpoint
- Verify service data format matches schema
- Check browser console for errors

### Logs Not Displaying
- Verify backend has logs at `/api/logs`
- Check log type parameter is supported
- Ensure log format matches expected structure

## Future Enhancements

- [ ] Authentication/login system
- [ ] Real-time WebSocket updates
- [ ] Historical metrics graphs
- [ ] Service dependency visualization
- [ ] Custom action templates
- [ ] Email/Slack alerting
- [ ] Multi-server dashboard
- [ ] User role management

## License

MIT License - feel free to use this for personal or commercial projects.

## Support

For issues, questions, or feature requests, please create an issue or contact the development team.

---

**Made with ❤️ for DevOps and system administrators**
