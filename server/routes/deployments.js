const express = require('express');
const router = express.Router();

// Mock deployments data
let deployments = [
  {
    id: 1,
    environmentId: 1,
    environmentName: 'Production',
    version: 'v2.1.4',
    branch: 'main',
    commit: 'a1b2c3d4',
    status: 'success',
    deployedBy: 'john.doe@company.com',
    deployedAt: '2024-01-15T10:30:00Z',
    duration: '4m 32s',
    description: 'Hotfix for payment processing issue'
  },
  {
    id: 2,
    environmentId: 2,
    environmentName: 'Staging',
    version: 'v2.2.0-rc1',
    branch: 'release/v2.2.0',
    commit: 'e5f6g7h8',
    status: 'success',
    deployedBy: 'jane.smith@company.com',
    deployedAt: '2024-01-16T14:20:00Z',
    duration: '6m 18s',
    description: 'Release candidate for v2.2.0'
  },
  {
    id: 3,
    environmentId: 3,
    environmentName: 'Development',
    version: 'v2.2.0-dev',
    branch: 'feature/new-dashboard',
    commit: 'i9j0k1l2',
    status: 'in-progress',
    deployedBy: 'dev.team@company.com',
    deployedAt: '2024-01-16T16:45:00Z',
    duration: null,
    description: 'New dashboard feature implementation'
  }
];

// Get all deployments
router.get('/', (req, res) => {
  const { environmentId, status, limit } = req.query;
  
  let filteredDeployments = [...deployments];
  
  if (environmentId) {
    filteredDeployments = filteredDeployments.filter(d => d.environmentId === parseInt(environmentId));
  }
  
  if (status) {
    filteredDeployments = filteredDeployments.filter(d => d.status === status);
  }
  
  if (limit) {
    filteredDeployments = filteredDeployments.slice(0, parseInt(limit));
  }
  
  // Sort by deployment date (newest first)
  filteredDeployments.sort((a, b) => new Date(b.deployedAt) - new Date(a.deployedAt));
  
  res.json(filteredDeployments);
});

// Get deployment by ID
router.get('/:id', (req, res) => {
  const deployment = deployments.find(d => d.id === parseInt(req.params.id));
  if (!deployment) {
    return res.status(404).json({ error: 'Deployment not found' });
  }
  
  // Add detailed logs for the deployment
  const detailedDeployment = {
    ...deployment,
    logs: [
      { timestamp: '2024-01-16T16:45:01Z', level: 'info', message: 'Starting deployment process' },
      { timestamp: '2024-01-16T16:45:15Z', level: 'info', message: 'Pulling latest code from repository' },
      { timestamp: '2024-01-16T16:46:30Z', level: 'info', message: 'Installing dependencies' },
      { timestamp: '2024-01-16T16:48:12Z', level: 'info', message: 'Running database migrations' },
      { timestamp: '2024-01-16T16:49:45Z', level: 'info', message: 'Building application' },
      { timestamp: '2024-01-16T16:51:20Z', level: 'info', message: 'Running tests' },
      { timestamp: '2024-01-16T16:52:10Z', level: 'info', message: 'Deployment completed successfully' }
    ],
    changes: [
      { type: 'added', file: 'src/components/Dashboard.jsx', description: 'New dashboard component' },
      { type: 'modified', file: 'src/api/routes.js', description: 'Added new API endpoints' },
      { type: 'modified', file: 'package.json', description: 'Updated dependencies' },
      { type: 'deleted', file: 'src/legacy/oldDashboard.js', description: 'Removed deprecated dashboard' }
    ]
  };
  
  res.json(detailedDeployment);
});

// Create new deployment
router.post('/', async (req, res) => {
  const { environmentId, version, branch, description, deployedBy } = req.body;
  
  if (!environmentId || !version || !branch || !deployedBy) {
    return res.status(400).json({ 
      error: 'Missing required fields: environmentId, version, branch, deployedBy' 
    });
  }
  
  const newDeployment = {
    id: deployments.length + 1,
    environmentId: parseInt(environmentId),
    environmentName: getEnvironmentName(environmentId),
    version,
    branch,
    commit: generateCommitHash(),
    status: 'in-progress',
    deployedBy,
    deployedAt: new Date().toISOString(),
    duration: null,
    description: description || `Deployment of ${version} to ${getEnvironmentName(environmentId)}`
  };
  
  deployments.push(newDeployment);
  
  // Emit real-time update
  const io = req.app.get('io');
  io.emit('deploymentStarted', newDeployment);
  
  // Simulate deployment process
  simulateDeployment(newDeployment.id, io);
  
  res.status(201).json(newDeployment);
});

// Rollback deployment
router.post('/:id/rollback', (req, res) => {
  const deployment = deployments.find(d => d.id === parseInt(req.params.id));
  if (!deployment) {
    return res.status(404).json({ error: 'Deployment not found' });
  }
  
  const rollbackDeployment = {
    id: deployments.length + 1,
    environmentId: deployment.environmentId,
    environmentName: deployment.environmentName,
    version: `${deployment.version}-rollback`,
    branch: deployment.branch,
    commit: deployment.commit,
    status: 'in-progress',
    deployedBy: req.body.rollbackBy || 'system',
    deployedAt: new Date().toISOString(),
    duration: null,
    description: `Rollback deployment ${deployment.id} (${deployment.version})`
  };
  
  deployments.push(rollbackDeployment);
  
  // Emit real-time update
  const io = req.app.get('io');
  io.emit('rollbackStarted', rollbackDeployment);
  
  // Simulate rollback process (faster than regular deployment)
  simulateDeployment(rollbackDeployment.id, io, true);
  
  res.json(rollbackDeployment);
});

// Get deployment statistics
router.get('/stats/overview', (req, res) => {
  const { days = 30 } = req.query;
  const cutoffDate = new Date(Date.now() - (parseInt(days) * 24 * 60 * 60 * 1000));
  
  const recentDeployments = deployments.filter(d => new Date(d.deployedAt) > cutoffDate);
  
  const stats = {
    total: recentDeployments.length,
    successful: recentDeployments.filter(d => d.status === 'success').length,
    failed: recentDeployments.filter(d => d.status === 'failed').length,
    inProgress: recentDeployments.filter(d => d.status === 'in-progress').length,
    averageDeploymentTime: calculateAverageDeploymentTime(recentDeployments),
    deploymentFrequency: {
      daily: Math.round(recentDeployments.length / parseInt(days)),
      weekly: Math.round(recentDeployments.length / (parseInt(days) / 7))
    },
    topDeployers: getTopDeployers(recentDeployments),
    environmentBreakdown: getEnvironmentBreakdown(recentDeployments)
  };
  
  res.json(stats);
});

// Helper functions
function getEnvironmentName(environmentId) {
  const envNames = { 1: 'Production', 2: 'Staging', 3: 'Development' };
  return envNames[environmentId] || 'Unknown';
}

function generateCommitHash() {
  return Math.random().toString(36).substring(2, 10);
}

function simulateDeployment(deploymentId, io, isRollback = false) {
  const deployment = deployments.find(d => d.id === deploymentId);
  if (!deployment) return;
  
  const duration = isRollback ? 2000 : 5000; // Rollbacks are faster
  
  setTimeout(() => {
    deployment.status = Math.random() > 0.1 ? 'success' : 'failed'; // 90% success rate
    deployment.duration = isRollback ? '1m 30s' : `${Math.floor(Math.random() * 8) + 2}m ${Math.floor(Math.random() * 60)}s`;
    
    io.emit('deploymentCompleted', deployment);
  }, duration);
}

function calculateAverageDeploymentTime(deployments) {
  const completedDeployments = deployments.filter(d => d.duration && d.status !== 'in-progress');
  if (completedDeployments.length === 0) return '0m 0s';
  
  // Mock calculation - in real app, parse duration strings
  return '5m 23s';
}

function getTopDeployers(deployments) {
  const deployerCounts = {};
  deployments.forEach(d => {
    deployerCounts[d.deployedBy] = (deployerCounts[d.deployedBy] || 0) + 1;
  });
  
  return Object.entries(deployerCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([deployer, count]) => ({ deployer, count }));
}

function getEnvironmentBreakdown(deployments) {
  const envCounts = {};
  deployments.forEach(d => {
    envCounts[d.environmentName] = (envCounts[d.environmentName] || 0) + 1;
  });
  
  return envCounts;
}

module.exports = router; 