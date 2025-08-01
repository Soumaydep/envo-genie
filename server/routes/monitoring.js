const express = require('express');
const router = express.Router();
const os = require('os');

// Generate mock metrics data
const generateMetrics = () => {
  return {
    timestamp: new Date().toISOString(),
    cpu: {
      usage: Math.random() * 100,
      cores: os.cpus().length,
      load: os.loadavg()
    },
    memory: {
      total: os.totalmem(),
      free: os.freemem(),
      used: os.totalmem() - os.freemem(),
      percentage: ((os.totalmem() - os.freemem()) / os.totalmem()) * 100
    },
    network: {
      bytesIn: Math.floor(Math.random() * 1000000),
      bytesOut: Math.floor(Math.random() * 800000),
      packetsIn: Math.floor(Math.random() * 5000),
      packetsOut: Math.floor(Math.random() * 4000)
    },
    disk: {
      usage: Math.random() * 100,
      totalSpace: 500 * 1024 * 1024 * 1024, // 500GB
      freeSpace: Math.random() * 200 * 1024 * 1024 * 1024 // Random free space
    }
  };
};

// Get current system metrics
router.get('/metrics', (req, res) => {
  const metrics = generateMetrics();
  res.json(metrics);
});

// Get environment-specific metrics
router.get('/environment/:id', (req, res) => {
  const envId = parseInt(req.params.id);
  const metrics = {
    environmentId: envId,
    ...generateMetrics(),
    applicationMetrics: {
      requestsPerSecond: Math.floor(Math.random() * 1000),
      errorRate: Math.random() * 5,
      averageResponseTime: Math.floor(Math.random() * 500) + 50,
      activeConnections: Math.floor(Math.random() * 200),
      throughput: Math.floor(Math.random() * 10000)
    }
  };
  res.json(metrics);
});

// Get alerts and notifications
router.get('/alerts', (req, res) => {
  const alerts = [
    {
      id: 1,
      type: 'warning',
      environment: 'Development',
      message: 'High memory usage detected (87%)',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      severity: 'medium',
      acknowledged: false
    },
    {
      id: 2,
      type: 'error',
      environment: 'Production',
      message: 'Database connection pool exhausted',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      severity: 'high',
      acknowledged: true
    },
    {
      id: 3,
      type: 'info',
      environment: 'Staging',
      message: 'Deployment completed successfully',
      timestamp: new Date(Date.now() - 1200000).toISOString(),
      severity: 'low',
      acknowledged: false
    }
  ];
  
  res.json(alerts);
});

// Acknowledge alert
router.put('/alerts/:id/acknowledge', (req, res) => {
  const alertId = parseInt(req.params.id);
  
  // In production, update the database
  res.json({
    success: true,
    message: `Alert ${alertId} acknowledged`,
    timestamp: new Date().toISOString()
  });
});

// Get performance trends
router.get('/trends/:environmentId', (req, res) => {
  const environmentId = parseInt(req.params.environmentId);
  const hours = parseInt(req.query.hours) || 24;
  
  // Generate trend data for the specified time period
  const trendData = [];
  const now = new Date();
  
  for (let i = hours; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - (i * 60 * 60 * 1000));
    trendData.push({
      timestamp: timestamp.toISOString(),
      cpu: Math.random() * 100,
      memory: Math.random() * 100,
      responseTime: Math.floor(Math.random() * 300) + 50,
      errorRate: Math.random() * 5,
      requestsPerSecond: Math.floor(Math.random() * 800) + 100
    });
  }
  
  res.json({
    environmentId,
    period: `${hours}h`,
    data: trendData
  });
});

// Get uptime statistics
router.get('/uptime/:environmentId', (req, res) => {
  const environmentId = parseInt(req.params.environmentId);
  
  const uptimeData = {
    environmentId,
    current: {
      uptime: Math.random() * 100,
      downtime: Math.random() * 5,
      lastIncident: new Date(Date.now() - Math.random() * 86400000).toISOString()
    },
    historical: {
      last7Days: 99.2,
      last30Days: 98.9,
      last90Days: 99.1,
      lastYear: 99.5
    },
    incidents: [
      {
        date: new Date(Date.now() - 432000000).toISOString(),
        duration: '12 minutes',
        cause: 'Database maintenance',
        impact: 'Service unavailable'
      },
      {
        date: new Date(Date.now() - 864000000).toISOString(),
        duration: '5 minutes',
        cause: 'Network congestion',
        impact: 'Slow response times'
      }
    ]
  };
  
  res.json(uptimeData);
});

module.exports = router; 