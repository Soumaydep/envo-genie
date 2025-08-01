# 🧞‍♂️ Envo-Genie

**Environment Management Tool for Development Teams**

Envo-Genie is a comprehensive environment management dashboard that helps development teams monitor, manage, and deploy across multiple environments with real-time insights and automated workflows.

## ✨ Features

### 🏠 Dashboard
- **Environment Overview**: Real-time status of all environments
- **Health Monitoring**: Visual health indicators and uptime statistics
- **Quick Stats**: Environment counts, deployment metrics, and system status
- **Live Updates**: Real-time updates via WebSocket connections

### 🖥️ Environment Management
- **Multi-Environment Support**: Production, Staging, Development environments
- **Health Checks**: Automated and manual health monitoring
- **Environment Configuration**: Easy setup and configuration management
- **Status Tracking**: Real-time environment status and response times

### 📊 Monitoring & Alerts
- **System Metrics**: CPU, Memory, Network, and Disk usage monitoring
- **Performance Trends**: Historical performance data with interactive charts
- **Alert Management**: Real-time alerts with severity levels and acknowledgment
- **Custom Dashboards**: Tailored monitoring views for different environments

### 🚀 Deployment Management
- **Deployment Tracking**: Complete deployment history and status
- **One-Click Deployments**: Easy deployment initiation with form-based interface
- **Rollback Support**: Quick rollback to previous deployments
- **Deployment Analytics**: Statistics on deployment frequency and success rates

### 🌙 Theme Support
- **Dark/Light Mode**: Beautiful day and night themes with smooth transitions
- **Auto Detection**: Automatically detects system preference on first visit
- **Persistent Settings**: Remembers your theme choice across sessions
- **Smooth Animations**: Elegant transitions between themes

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js framework
- **Socket.IO** for real-time communication
- **Winston** for logging
- **Axios** for HTTP requests
- **Node-cron** for scheduled tasks

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **React Router** for navigation
- **React Hot Toast** for notifications
- **Heroicons** for icons

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd AI_sampl
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```

3. **Start the application**
   ```bash
   npm run dev
   ```

This will start both the backend server (port 5000) and React frontend (port 3000) simultaneously.

### URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

## 📁 Project Structure

```
envo-genie/
├── client/                 # React frontend application
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable React components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts (Socket.IO)
│   │   └── ...
│   ├── package.json
│   └── tailwind.config.js
├── server/                 # Node.js backend application
│   ├── routes/             # API route handlers
│   │   ├── environments.js
│   │   ├── monitoring.js
│   │   └── deployments.js
│   ├── index.js           # Main server file
│   └── package.json
├── package.json           # Root package.json with scripts
└── README.md
```

## 🔌 API Endpoints

### Environments
- `GET /api/environments` - Get all environments
- `POST /api/environments` - Create new environment
- `PUT /api/environments/:id` - Update environment
- `DELETE /api/environments/:id` - Delete environment
- `POST /api/environments/:id/health-check` - Run health check

### Monitoring
- `GET /api/monitoring/metrics` - Get current system metrics
- `GET /api/monitoring/alerts` - Get all alerts
- `GET /api/monitoring/trends/:id` - Get performance trends
- `PUT /api/monitoring/alerts/:id/acknowledge` - Acknowledge alert

### Deployments
- `GET /api/deployments` - Get all deployments
- `POST /api/deployments` - Create new deployment
- `GET /api/deployments/:id` - Get deployment details
- `POST /api/deployments/:id/rollback` - Rollback deployment

## 🎯 Usage Guide

### Adding a New Environment

1. Navigate to the **Environments** page
2. Click **"Add Environment"**
3. Fill in the required details:
   - **Name**: Environment identifier
   - **Type**: production, staging, or development
   - **URL**: Environment endpoint
4. Click **"Add Environment"**

### Running Health Checks

1. Go to the **Environments** page
2. Find your environment in the table
3. Click the **Play** button in the Actions column
4. Monitor the health status update in real-time

### Creating a Deployment

1. Navigate to the **Deployments** page
2. Click **"New Deployment"**
3. Fill in deployment details:
   - **Environment**: Select target environment
   - **Version**: Application version
   - **Branch**: Git branch
   - **Deployed By**: Your email
   - **Description**: Optional deployment notes
4. Click **"Deploy"**

### Monitoring System Health

1. Visit the **Monitoring** page
2. View real-time metrics for CPU, Memory, and Network
3. Check performance trends over time
4. Review and acknowledge alerts as needed

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `server/` directory:

```env
PORT=5000
NODE_ENV=development
```

### Customization

- **Tailwind Configuration**: Modify `client/tailwind.config.js`
- **API Configuration**: Update server endpoints in `server/routes/`
- **Real-time Features**: Configure Socket.IO settings in `server/index.js`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the application logs in the terminal
2. Verify all services are running on correct ports
3. Ensure all dependencies are installed
4. Check network connectivity between frontend and backend

---

**Built with ❤️ for Environment Teams** 