const express = require('express');
const router = express.Router();

// Mock data for environment cloning
let cloneRequests = [
  {
    id: 1,
    name: 'Production → Staging Clone',
    sourceEnvironmentId: 2,
    sourceEnvironment: {
      id: 2,
      name: 'Payment Gateway - Production',
      type: 'production',
      provider: 'aws',
      region: 'us-west-2'
    },
    targetName: 'Payment Gateway - Staging',
    targetEnvironment: 'staging',
    targetProvider: 'aws',
    targetRegion: 'us-east-1',
    requestedBy: 'Alice Johnson',
    department: 'Engineering',
    purpose: 'Create staging environment for testing new payment flows',
    requestedAt: '2024-01-20T10:30:00.000Z',
    status: 'completed',
    completedAt: '2024-01-20T12:45:00.000Z',
    cloneType: 'full',
    configurations: {
      includeData: false,
      includeSecrets: false,
      includeLogs: false,
      includeMonitoring: true,
      includeNetworking: true,
      customizations: [
        'Reduce instance sizes by 50%',
        'Remove production monitoring alerts',
        'Update database connection strings'
      ]
    },
    mapping: {
      instances: [
        { source: 'm5.xlarge', target: 'm5.large', count: 3 },
        { source: 'c5.2xlarge', target: 'c5.xlarge', count: 2 }
      ],
      storage: [
        { source: 'io2-500GB', target: 'gp3-250GB' },
        { source: 'gp3-1TB', target: 'gp3-500GB' }
      ]
    },
    progress: {
      totalSteps: 8,
      completedSteps: 8,
      currentStep: 'completed',
      steps: [
        { id: 1, name: 'Validate source environment', status: 'completed', duration: 45 },
        { id: 2, name: 'Create target infrastructure', status: 'completed', duration: 180 },
        { id: 3, name: 'Clone application code', status: 'completed', duration: 120 },
        { id: 4, name: 'Configure networking', status: 'completed', duration: 90 },
        { id: 5, name: 'Setup monitoring', status: 'completed', duration: 60 },
        { id: 6, name: 'Apply customizations', status: 'completed', duration: 75 },
        { id: 7, name: 'Run health checks', status: 'completed', duration: 30 },
        { id: 8, name: 'Finalize clone', status: 'completed', duration: 15 }
      ]
    },
    estimatedCost: 847.50,
    actualCost: 823.20,
    estimatedDuration: 90,
    actualDuration: 135,
    conflicts: [],
    rollbackAvailable: true,
    clonedEnvironmentId: 15
  },
  {
    id: 2,
    name: 'Dev → Test Clone',
    sourceEnvironmentId: 1,
    sourceEnvironment: {
      id: 1,
      name: 'Auth Service - Development',
      type: 'development',
      provider: 'aws',
      region: 'us-east-1'
    },
    targetName: 'Auth Service - Integration Test',
    targetEnvironment: 'testing',
    targetProvider: 'aws',
    targetRegion: 'us-east-1',
    requestedBy: 'Bob Wilson',
    department: 'Engineering',
    purpose: 'Clone development environment for integration testing',
    requestedAt: '2024-01-22T14:15:00.000Z',
    status: 'in_progress',
    cloneType: 'configuration_only',
    configurations: {
      includeData: true,
      includeSecrets: false,
      includeLogs: false,
      includeMonitoring: true,
      includeNetworking: false,
      customizations: [
        'Use test database instance',
        'Configure test API endpoints',
        'Enable debug logging'
      ]
    },
    mapping: {
      instances: [
        { source: 't3.medium', target: 't3.medium', count: 2 },
        { source: 't3.large', target: 't3.medium', count: 1 }
      ]
    },
    progress: {
      totalSteps: 6,
      completedSteps: 4,
      currentStep: 'applying_customizations',
      steps: [
        { id: 1, name: 'Validate source environment', status: 'completed', duration: 30 },
        { id: 2, name: 'Create target infrastructure', status: 'completed', duration: 120 },
        { id: 3, name: 'Clone configuration', status: 'completed', duration: 60 },
        { id: 4, name: 'Setup test data', status: 'completed', duration: 90 },
        { id: 5, name: 'Apply customizations', status: 'in_progress', startedAt: '2024-01-22T15:30:00.000Z' },
        { id: 6, name: 'Finalize clone', status: 'pending' }
      ]
    },
    estimatedCost: 245.80,
    estimatedDuration: 45,
    conflicts: [
      {
        id: 1,
        type: 'resource_conflict',
        description: 'Target resource name already exists',
        resource: 'auth-service-db-test',
        resolution: 'auto_rename',
        resolvedName: 'auth-service-db-test-2024'
      }
    ]
  },
  {
    id: 3,
    name: 'Legacy Migration Clone',
    sourceEnvironmentId: 3,
    sourceEnvironment: {
      id: 3,
      name: 'Legacy System - On-Premise',
      type: 'production',
      provider: 'on-premise',
      region: 'datacenter-1'
    },
    targetName: 'Legacy System - AWS Migration',
    targetEnvironment: 'migration',
    targetProvider: 'aws',
    targetRegion: 'us-west-2',
    requestedBy: 'Charlie Brown',
    department: 'Operations',
    purpose: 'Migrate legacy on-premise system to AWS cloud',
    requestedAt: '2024-01-18T09:00:00.000Z',
    status: 'failed',
    failedAt: '2024-01-18T11:30:00.000Z',
    failureReason: 'Incompatible database version detected',
    cloneType: 'migration',
    configurations: {
      includeData: true,
      includeSecrets: true,
      includeLogs: true,
      includeMonitoring: true,
      includeNetworking: true,
      customizations: [
        'Migrate to RDS MySQL 8.0',
        'Convert to containerized architecture',
        'Implement auto-scaling'
      ]
    },
    progress: {
      totalSteps: 10,
      completedSteps: 3,
      currentStep: 'failed',
      steps: [
        { id: 1, name: 'Assess source environment', status: 'completed', duration: 60 },
        { id: 2, name: 'Plan migration strategy', status: 'completed', duration: 120 },
        { id: 3, name: 'Validate compatibility', status: 'completed', duration: 90 },
        { id: 4, name: 'Create migration infrastructure', status: 'failed', failureReason: 'Database version incompatibility' }
      ]
    },
    estimatedCost: 2450.00,
    estimatedDuration: 480,
    conflicts: [
      {
        id: 1,
        type: 'compatibility_conflict',
        description: 'Source MySQL 5.6 incompatible with target RDS MySQL 8.0',
        resource: 'legacy-db',
        resolution: 'manual_intervention',
        recommendedAction: 'Upgrade source database or use MySQL 5.7 as intermediate step'
      }
    ],
    rollbackAvailable: false
  }
];

let cloneTemplates = [
  {
    id: 1,
    name: 'Production to Staging',
    description: 'Clone production environment to staging with reduced resources',
    sourceType: 'production',
    targetType: 'staging',
    defaultConfigurations: {
      includeData: false,
      includeSecrets: false,
      includeLogs: false,
      includeMonitoring: true,
      includeNetworking: true,
      resourceScaling: 0.5,
      customizations: [
        'Reduce instance sizes by 50%',
        'Remove production alerts',
        'Use staging database'
      ]
    },
    estimatedDurationMinutes: 120,
    popularityScore: 95
  },
  {
    id: 2,
    name: 'Development to Testing',
    description: 'Clone development environment for integration testing',
    sourceType: 'development',
    targetType: 'testing',
    defaultConfigurations: {
      includeData: true,
      includeSecrets: false,
      includeLogs: false,
      includeMonitoring: true,
      includeNetworking: false,
      resourceScaling: 1.0,
      customizations: [
        'Use test data sets',
        'Enable debug mode',
        'Configure test endpoints'
      ]
    },
    estimatedDurationMinutes: 60,
    popularityScore: 87
  },
  {
    id: 3,
    name: 'Disaster Recovery Clone',
    description: 'Create disaster recovery environment in different region',
    sourceType: 'production',
    targetType: 'disaster_recovery',
    defaultConfigurations: {
      includeData: true,
      includeSecrets: true,
      includeLogs: false,
      includeMonitoring: true,
      includeNetworking: true,
      resourceScaling: 1.0,
      customizations: [
        'Configure cross-region replication',
        'Setup DR monitoring',
        'Enable backup schedules'
      ]
    },
    estimatedDurationMinutes: 240,
    popularityScore: 72
  }
];

let nextCloneId = 4;

// GET /api/environment-cloning/requests - Get all clone requests
router.get('/requests', (req, res) => {
  try {
    const { status, department, cloneType } = req.query;
    let filteredRequests = [...cloneRequests];

    if (status) {
      filteredRequests = filteredRequests.filter(r => r.status === status);
    }
    if (department) {
      filteredRequests = filteredRequests.filter(r => 
        r.department.toLowerCase().includes(department.toLowerCase())
      );
    }
    if (cloneType) {
      filteredRequests = filteredRequests.filter(r => r.cloneType === cloneType);
    }

    // Sort by request date (newest first)
    filteredRequests.sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));

    res.json({
      success: true,
      data: filteredRequests,
      total: filteredRequests.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch clone requests',
      error: error.message
    });
  }
});

// GET /api/environment-cloning/requests/:id - Get specific clone request
router.get('/requests/:id', (req, res) => {
  try {
    const cloneRequest = cloneRequests.find(r => r.id === parseInt(req.params.id));
    if (!cloneRequest) {
      return res.status(404).json({
        success: false,
        message: 'Clone request not found'
      });
    }

    res.json({
      success: true,
      data: cloneRequest
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch clone request',
      error: error.message
    });
  }
});

// POST /api/environment-cloning/requests - Create new clone request
router.post('/requests', (req, res) => {
  try {
    const {
      name,
      sourceEnvironmentId,
      sourceEnvironment,
      targetName,
      targetEnvironment,
      targetProvider,
      targetRegion,
      purpose,
      cloneType = 'full',
      configurations,
      mapping
    } = req.body;

    if (!name || !sourceEnvironmentId || !targetName || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Name, source environment, target name, and purpose are required'
      });
    }

    const newCloneRequest = {
      id: nextCloneId++,
      name,
      sourceEnvironmentId,
      sourceEnvironment: sourceEnvironment || {
        id: sourceEnvironmentId,
        name: 'Source Environment',
        type: 'unknown'
      },
      targetName,
      targetEnvironment: targetEnvironment || 'staging',
      targetProvider: targetProvider || 'aws',
      targetRegion: targetRegion || 'us-east-1',
      requestedBy: 'Current User',
      department: 'Engineering',
      purpose,
      requestedAt: new Date().toISOString(),
      status: 'pending',
      cloneType,
      configurations: {
        includeData: false,
        includeSecrets: false,
        includeLogs: false,
        includeMonitoring: true,
        includeNetworking: true,
        customizations: [],
        ...configurations
      },
      mapping: mapping || {},
      progress: {
        totalSteps: 6,
        completedSteps: 0,
        currentStep: 'pending',
        steps: [
          { id: 1, name: 'Validate source environment', status: 'pending' },
          { id: 2, name: 'Create target infrastructure', status: 'pending' },
          { id: 3, name: 'Clone configuration', status: 'pending' },
          { id: 4, name: 'Apply customizations', status: 'pending' },
          { id: 5, name: 'Run validation tests', status: 'pending' },
          { id: 6, name: 'Finalize clone', status: 'pending' }
        ]
      },
      estimatedCost: Math.floor(Math.random() * 1000) + 200,
      estimatedDuration: Math.floor(Math.random() * 120) + 30,
      conflicts: [],
      rollbackAvailable: false
    };

    cloneRequests.push(newCloneRequest);

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('cloneRequestCreated', newCloneRequest);
    }

    res.status(201).json({
      success: true,
      data: newCloneRequest,
      message: 'Clone request created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create clone request',
      error: error.message
    });
  }
});

// POST /api/environment-cloning/requests/:id/start - Start cloning process
router.post('/requests/:id/start', (req, res) => {
  try {
    const cloneIndex = cloneRequests.findIndex(r => r.id === parseInt(req.params.id));
    if (cloneIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Clone request not found'
      });
    }

    const cloneRequest = cloneRequests[cloneIndex];

    if (cloneRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Clone request is not in pending status'
      });
    }

    // Start cloning process
    cloneRequest.status = 'in_progress';
    cloneRequest.startedAt = new Date().toISOString();
    cloneRequest.progress.currentStep = 'validating_source';
    cloneRequest.progress.steps[0].status = 'in_progress';
    cloneRequest.progress.steps[0].startedAt = new Date().toISOString();

    cloneRequests[cloneIndex] = cloneRequest;

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('cloneStarted', {
        requestId: cloneRequest.id,
        name: cloneRequest.name,
        sourceEnvironment: cloneRequest.sourceEnvironment.name,
        targetName: cloneRequest.targetName
      });
    }

    // Simulate cloning progress
    simulateCloneProgress(cloneRequest.id, io);

    res.json({
      success: true,
      data: cloneRequest,
      message: 'Clone process started successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to start clone process',
      error: error.message
    });
  }
});

// POST /api/environment-cloning/requests/:id/cancel - Cancel cloning process
router.post('/requests/:id/cancel', (req, res) => {
  try {
    const cloneIndex = cloneRequests.findIndex(r => r.id === parseInt(req.params.id));
    if (cloneIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Clone request not found'
      });
    }

    const cloneRequest = cloneRequests[cloneIndex];

    if (cloneRequest.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Can only cancel in-progress clone requests'
      });
    }

    cloneRequest.status = 'cancelled';
    cloneRequest.cancelledAt = new Date().toISOString();
    cloneRequest.cancelledBy = 'Current User';

    cloneRequests[cloneIndex] = cloneRequest;

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('cloneCancelled', {
        requestId: cloneRequest.id,
        name: cloneRequest.name
      });
    }

    res.json({
      success: true,
      data: cloneRequest,
      message: 'Clone process cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to cancel clone process',
      error: error.message
    });
  }
});

// GET /api/environment-cloning/templates - Get clone templates
router.get('/templates', (req, res) => {
  try {
    res.json({
      success: true,
      data: cloneTemplates
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch clone templates',
      error: error.message
    });
  }
});

// Simulate clone progress
function simulateCloneProgress(cloneId, io) {
  const cloneRequest = cloneRequests.find(r => r.id === cloneId);
  if (!cloneRequest || cloneRequest.status !== 'in_progress') return;

  let currentStepIndex = 0;
  
  const progressInterval = setInterval(() => {
    const updatedClone = cloneRequests.find(r => r.id === cloneId);
    if (!updatedClone || updatedClone.status !== 'in_progress') {
      clearInterval(progressInterval);
      return;
    }

    if (currentStepIndex < updatedClone.progress.steps.length) {
      const currentStep = updatedClone.progress.steps[currentStepIndex];
      
      // Complete current step
      currentStep.status = 'completed';
      currentStep.duration = Math.floor(Math.random() * 120) + 30;
      updatedClone.progress.completedSteps = currentStepIndex + 1;

      // Move to next step
      currentStepIndex++;
      
      if (currentStepIndex < updatedClone.progress.steps.length) {
        const nextStep = updatedClone.progress.steps[currentStepIndex];
        nextStep.status = 'in_progress';
        nextStep.startedAt = new Date().toISOString();
        updatedClone.progress.currentStep = nextStep.name.toLowerCase().replace(/\s+/g, '_');

        // Emit progress update
        if (io) {
          io.emit('cloneProgress', {
            requestId: updatedClone.id,
            name: updatedClone.name,
            progress: updatedClone.progress,
            currentStep: nextStep.name,
            completionPercentage: Math.round((updatedClone.progress.completedSteps / updatedClone.progress.totalSteps) * 100)
          });
        }
      } else {
        // All steps completed
        updatedClone.status = 'completed';
        updatedClone.completedAt = new Date().toISOString();
        updatedClone.progress.currentStep = 'completed';
        updatedClone.actualDuration = updatedClone.progress.steps.reduce((sum, step) => sum + (step.duration || 0), 0);
        updatedClone.actualCost = updatedClone.estimatedCost * (0.8 + Math.random() * 0.4); // +/- 20% variance
        updatedClone.rollbackAvailable = true;
        updatedClone.clonedEnvironmentId = Math.floor(Math.random() * 1000) + 100;

        // Emit completion event
        if (io) {
          io.emit('cloneCompleted', {
            requestId: updatedClone.id,
            name: updatedClone.name,
            targetName: updatedClone.targetName,
            actualDuration: updatedClone.actualDuration,
            actualCost: updatedClone.actualCost
          });
        }

        clearInterval(progressInterval);
      }
    }
  }, 3000); // Progress every 3 seconds for demo
}

// GET /api/environment-cloning/stats - Get cloning statistics
router.get('/stats', (req, res) => {
  try {
    const totalRequests = cloneRequests.length;
    const completedRequests = cloneRequests.filter(r => r.status === 'completed').length;
    const inProgressRequests = cloneRequests.filter(r => r.status === 'in_progress').length;
    const failedRequests = cloneRequests.filter(r => r.status === 'failed').length;
    
    const successRate = totalRequests > 0 ? (completedRequests / totalRequests * 100).toFixed(1) : 0;
    
    const avgDuration = cloneRequests
      .filter(r => r.actualDuration)
      .reduce((sum, r) => sum + r.actualDuration, 0) / Math.max(completedRequests, 1);
    
    const avgCost = cloneRequests
      .filter(r => r.actualCost)
      .reduce((sum, r) => sum + r.actualCost, 0) / Math.max(completedRequests, 1);

    const cloneTypeDistribution = cloneRequests.reduce((acc, r) => {
      acc[r.cloneType] = (acc[r.cloneType] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        summary: {
          totalRequests,
          completedRequests,
          inProgressRequests,
          failedRequests,
          successRate: parseFloat(successRate)
        },
        performance: {
          avgDuration: Math.round(avgDuration),
          avgCost: Math.round(avgCost * 100) / 100
        },
        distribution: cloneTypeDistribution
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cloning statistics',
      error: error.message
    });
  }
});

module.exports = router; 