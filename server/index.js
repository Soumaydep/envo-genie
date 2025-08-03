const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import database and models
const { testConnection } = require('./config/database');
const { setupDatabase } = require('./scripts/setupDatabase');

const app = express();
const server = http.createServer(app);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false
}));

// Compression middleware
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 1000, // limit each IP to 100 requests per windowMs in production
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Configure CORS based on environment
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.CLIENT_URL || true 
    : "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Socket.IO setup with CORS
const io = socketIo(server, {
  cors: corsOptions
});

// Make io accessible to routes
app.locals.io = io;

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Initialize database connection
async function initializeDatabase() {
  try {
    await testConnection();
    if (process.env.NODE_ENV !== 'production') {
      await setupDatabase();
    }
  } catch (error) {
    console.error('Database initialization failed:', error);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
}

// Import routes
const environmentRoutes = require('./routes/environments');
const monitoringRoutes = require('./routes/monitoring');
const deploymentRoutes = require('./routes/deployments');
const templateRoutes = require('./routes/environmentTemplates');
const blueprintRoutes = require('./routes/environmentBlueprints');
const provisioningRoutes = require('./routes/provisioningRequests');
const releaseRoutes = require('./routes/releases');
const costManagementRoutes = require('./routes/costManagement');
const environmentCloningRoutes = require('./routes/environmentCloning');
const complianceGovernanceRoutes = require('./routes/complianceGovernance');
const analyticsRoutes = require('./routes/analytics');
const dependencyManagementRoutes = require('./routes/dependencyManagement');

// API routes
app.use('/api/environments', environmentRoutes);
app.use('/api/deployments', deploymentRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/environment-templates', templateRoutes);
app.use('/api/environment-blueprints', blueprintRoutes);
app.use('/api/provisioning-requests', provisioningRoutes);
app.use('/api/releases', releaseRoutes);
app.use('/api/cost-management', costManagementRoutes);
app.use('/api/environment-cloning', environmentCloningRoutes);
app.use('/api/compliance-governance', complianceGovernanceRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/dependency-management', dependencyManagementRoutes);

// Serve static files from React build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  
  // Handle React routing - send all non-API requests to index.html
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
  });
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

const PORT = process.env.PORT || 5000;

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

// Start server
async function startServer() {
  try {
    await initializeDatabase();
    
    server.listen(PORT, () => {
      console.log(`🚀 Envo-Genie server running on port ${PORT}`);
      console.log(`📊 Environment monitoring active`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔒 Security middleware enabled`);
      console.log(`💾 Database connection established`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer(); 