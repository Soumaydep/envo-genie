# Envo-Genie - Environment Management Platform

<div align="center">
  <h3>🚀 Production-Ready Environment Management & Dependency Monitoring Platform</h3>
  <p>A comprehensive solution for managing development environments, monitoring dependencies, and ensuring security compliance.</p>
  
  ![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
  ![License](https://img.shields.io/badge/license-MIT-green.svg)
  ![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
  ![React](https://img.shields.io/badge/react-18.2.0-blue.svg)
</div>

## ✨ Features

### 🏗️ Environment Management
- **Environment Provisioning**: Create and manage development/staging/production environments
- **Environment Templates**: Reusable templates for consistent environment setup
- **Environment Cloning**: Clone existing environments for testing and development
- **Environment Monitoring**: Real-time health checks and performance monitoring

### 🔐 Dependency Management
- **Service Dependency Tracking**: Monitor service dependencies and relationships
- **Vulnerability Scanning**: Automated security vulnerability detection
- **Dependency Updates**: Manage and approve dependency updates
- **Impact Analysis**: Analyze the impact of changes across services

### 📊 Analytics & Monitoring
- **Real-time Dashboards**: Live monitoring of environment health and metrics
- **Cost Management**: Track and optimize cloud resource costs
- **Compliance Governance**: Ensure compliance with security policies
- **Advanced Analytics**: Detailed reports and insights

### 🚀 Deployment & Release
- **Release Management**: Manage application releases across environments
- **Deployment Automation**: Automated deployment pipelines
- **Rollback Capabilities**: Quick rollback to previous versions
- **Environment Booking**: Reserve environments for testing and development

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MySQL** database with Sequelize ORM
- **Socket.IO** for real-time updates
- **Security middleware** (Helmet, CORS, Rate limiting)

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for modern UI design
- **Socket.IO Client** for real-time updates
- **React Router** for navigation
- **React Hot Toast** for notifications

### Production Features
- **Docker** containerization
- **Production-grade error handling**
- **Offline functionality**
- **Automatic reconnection**
- **Environment-based configuration**

## 🚀 Quick Start

### Prerequisites
- Node.js >= 16.0.0
- MySQL >= 8.0
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/envo-genie.git
   cd envo-genie
   ```

2. **Install dependencies**
   ```bash
   npm install
   npm run install-all
   ```

3. **Set up environment variables**
   ```bash
   cp server/.env.example server/.env
   # Edit server/.env with your database credentials
   ```

4. **Set up the database**
   ```bash
   cd server
   npm run db:setup
   ```

5. **Start the development servers**
   ```bash
   npm run dev
   ```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🏗️ Project Structure

```
envo-genie/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # React contexts (Socket, Theme)
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Application pages
│   │   ├── config/         # Configuration files
│   │   └── App.tsx         # Main application component
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
├── server/                 # Node.js backend application
│   ├── config/             # Database and production config
│   ├── models/             # Sequelize database models
│   ├── routes/             # Express route handlers
│   ├── scripts/            # Database setup scripts
│   └── index.js            # Main server file
├── Dockerfile              # Docker container configuration
├── railway.json            # Railway deployment configuration
└── package.json            # Root package.json with scripts
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `server` directory:

```env
# Server Configuration
NODE_ENV=production
PORT=5000

# Database Configuration
DB_HOST=your-mysql-host
DB_PORT=3306
DB_NAME=envo_genie
DB_USER=your-db-user
DB_PASS=your-db-password

# Security
JWT_SECRET=your-super-secret-jwt-key

# Client Configuration
CLIENT_URL=https://your-domain.com

# Logging
LOG_LEVEL=info
```

## 🚀 Deployment

### Option 1: Railway (Recommended)

1. **Fork this repository** to your GitHub account

2. **Connect to Railway**
   - Visit [Railway.app](https://railway.app)
   - Connect your GitHub account
   - Deploy from your forked repository

3. **Add MySQL Database**
   - In Railway dashboard, click "New"
   - Select "Database" → "MySQL"
   - Railway will automatically provide connection details

4. **Configure Environment Variables**
   ```
   NODE_ENV=production
   DB_HOST=[Railway MySQL Host]
   DB_PORT=3306
   DB_NAME=railway
   DB_USER=root
   DB_PASS=[Railway MySQL Password]
   JWT_SECRET=your-production-jwt-secret
   CLIENT_URL=https://your-app.railway.app
   ```

5. **Deploy**
   - Railway will automatically build and deploy your application
   - Your app will be available at: `https://your-app.railway.app`

### Option 2: Docker Deployment

1. **Build the Docker image**
   ```bash
   docker build -t envo-genie .
   ```

2. **Run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

### Option 3: Traditional Server

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start the production server**
   ```bash
   npm start
   ```

## 📱 Features Showcase

### Dependency Management Dashboard
- Real-time service health monitoring
- Vulnerability tracking and management
- Dependency update approval workflow
- Service impact analysis

### Environment Provisioning
- Template-based environment creation
- Resource cost estimation
- Automated provisioning workflows
- Environment lifecycle management

### Monitoring & Analytics
- Real-time metrics dashboards
- Historical performance data
- Cost optimization recommendations
- Compliance reporting

## 🔒 Security Features

- **Rate limiting** to prevent abuse
- **Input validation** and sanitization
- **Helmet.js** for security headers
- **CORS** configuration
- **Environment-based secrets** management
- **Vulnerability scanning** for dependencies

## 🌐 Offline Support

The application works seamlessly offline with:
- **Automatic reconnection** when connection is restored
- **Offline indicators** to inform users of connection status
- **Local caching** of essential data
- **Graceful degradation** of real-time features

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. **Check the Issues** section on GitHub
2. **Create a new issue** with detailed information
3. **Join our community** discussions

## 🚀 Live Demo

**Production URL**: [Your deployed URL here]

**Demo Credentials**:
- The application doesn't require authentication for demo purposes
- All features are available for exploration

---

<div align="center">
  <p>Built with ❤️ for better environment management</p>
  <p>⭐ Star this repository if you find it helpful!</p>
</div> 