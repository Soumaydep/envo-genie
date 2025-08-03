const express = require('express');
const router = express.Router();

// Mock data for releases
let releases = [
  {
    id: 1,
    name: 'User Authentication v2.1.0',
    version: '2.1.0',
    description: 'Enhanced security features and OAuth integration',
    applicationId: 'user-auth-service',
    applicationName: 'User Authentication Service',
    createdBy: 'Alice Johnson',
    createdAt: '2024-01-15T10:00:00.000Z',
    status: 'in_progress',
    priority: 'high',
    releaseType: 'minor',
    targetDate: '2024-01-25T18:00:00.000Z',
    rollbackAvailable: true,
    tags: ['security', 'oauth', 'authentication'],
    pipeline: {
      stages: [
        {
          id: 'dev',
          name: 'Development',
          environment: 'development',
          status: 'completed',
          deployedAt: '2024-01-15T14:30:00.000Z',
          deployedBy: 'Alice Johnson',
          duration: 120,
          approvalRequired: false,
          testResults: {
            passed: 45,
            failed: 0,
            coverage: 92
          }
        },
        {
          id: 'test',
          name: 'Testing',
          environment: 'testing',
          status: 'completed',
          deployedAt: '2024-01-18T09:15:00.000Z',
          deployedBy: 'Bob Wilson',
          duration: 180,
          approvalRequired: false,
          testResults: {
            passed: 156,
            failed: 2,
            coverage: 89
          }
        },
        {
          id: 'staging',
          name: 'Staging',
          environment: 'staging',
          status: 'in_progress',
          startedAt: '2024-01-20T16:00:00.000Z',
          deployedBy: 'Charlie Brown',
          approvalRequired: true,
          approver: 'Dave Smith',
          approvedAt: '2024-01-20T15:45:00.000Z'
        },
        {
          id: 'prod',
          name: 'Production',
          environment: 'production',
          status: 'pending',
          approvalRequired: true,
          requiredApprovers: ['Dave Smith', 'Eve Davis']
        }
      ]
    },
    deploymentHistory: [
      {
        id: 'deploy-1',
        version: '2.0.9',
        environment: 'production',
        deployedAt: '2024-01-10T12:00:00.000Z',
        deployedBy: 'Alice Johnson',
        status: 'success',
        duration: 300
      }
    ],
    releaseNotes: {
      features: [
        'Added OAuth 2.0 support for Google and Microsoft',
        'Enhanced password strength validation',
        'Multi-factor authentication improvements'
      ],
      bugFixes: [
        'Fixed session timeout handling',
        'Resolved memory leak in token refresh'
      ],
      breaking: [
        'Updated API endpoint for user profile (v1 deprecated)'
      ]
    },
    metrics: {
      deploymentFrequency: 'weekly',
      leadTime: 8,
      changeFailureRate: 2.1,
      recoveryTime: 45
    }
  },
  {
    id: 2,
    name: 'Payment Gateway v1.5.2',
    version: '1.5.2',
    description: 'Bug fixes and performance improvements',
    applicationId: 'payment-gateway',
    applicationName: 'Payment Gateway Service',
    createdBy: 'Bob Wilson',
    createdAt: '2024-01-12T08:30:00.000Z',
    status: 'completed',
    priority: 'medium',
    releaseType: 'patch',
    targetDate: '2024-01-20T16:00:00.000Z',
    completedAt: '2024-01-19T14:30:00.000Z',
    rollbackAvailable: true,
    tags: ['payments', 'bugfix', 'performance'],
    pipeline: {
      stages: [
        {
          id: 'dev',
          name: 'Development',
          environment: 'development',
          status: 'completed',
          deployedAt: '2024-01-12T10:00:00.000Z',
          deployedBy: 'Bob Wilson',
          duration: 90
        },
        {
          id: 'test',
          name: 'Testing',
          environment: 'testing',
          status: 'completed',
          deployedAt: '2024-01-15T11:30:00.000Z',
          deployedBy: 'Charlie Brown',
          duration: 120
        },
        {
          id: 'staging',
          name: 'Staging',
          environment: 'staging',
          status: 'completed',
          deployedAt: '2024-01-17T13:00:00.000Z',
          deployedBy: 'Dave Smith',
          duration: 150
        },
        {
          id: 'prod',
          name: 'Production',
          environment: 'production',
          status: 'completed',
          deployedAt: '2024-01-19T14:30:00.000Z',
          deployedBy: 'Eve Davis',
          duration: 180,
          approvalRequired: true,
          approver: 'Dave Smith',
          approvedAt: '2024-01-19T14:00:00.000Z'
        }
      ]
    },
    releaseNotes: {
      features: [],
      bugFixes: [
        'Fixed payment timeout handling',
        'Improved error messages for failed transactions',
        'Resolved currency conversion edge cases'
      ],
      breaking: []
    },
    metrics: {
      deploymentFrequency: 'bi-weekly',
      leadTime: 7,
      changeFailureRate: 1.5,
      recoveryTime: 30
    }
  },
  {
    id: 3,
    name: 'Mobile App v3.0.0',
    version: '3.0.0',
    description: 'Major UI overhaul with new features',
    applicationId: 'mobile-app',
    applicationName: 'Customer Mobile App',
    createdBy: 'Charlie Brown',
    createdAt: '2024-01-08T14:00:00.000Z',
    status: 'planned',
    priority: 'critical',
    releaseType: 'major',
    targetDate: '2024-02-15T20:00:00.000Z',
    rollbackAvailable: false,
    tags: ['mobile', 'ui', 'major-release'],
    pipeline: {
      stages: [
        {
          id: 'dev',
          name: 'Development',
          environment: 'development',
          status: 'pending',
          approvalRequired: false
        },
        {
          id: 'test',
          name: 'Testing',
          environment: 'testing',
          status: 'pending',
          approvalRequired: false
        },
        {
          id: 'staging',
          name: 'Staging',
          environment: 'staging',
          status: 'pending',
          approvalRequired: true,
          requiredApprovers: ['Dave Smith']
        },
        {
          id: 'prod',
          name: 'Production',
          environment: 'production',
          status: 'pending',
          approvalRequired: true,
          requiredApprovers: ['Dave Smith', 'Eve Davis', 'Frank Miller']
        }
      ]
    },
    releaseNotes: {
      features: [
        'Complete UI redesign with dark mode support',
        'Enhanced offline capabilities',
        'Biometric authentication',
        'Push notification improvements'
      ],
      bugFixes: [],
      breaking: [
        'Minimum iOS version increased to 13.0',
        'Android API level increased to 26'
      ]
    }
  }
];

let nextReleaseId = 4;

// GET /api/releases - Get all releases
router.get('/', (req, res) => {
  try {
    const { status, priority, application } = req.query;
    let filteredReleases = [...releases];

    if (status) {
      filteredReleases = filteredReleases.filter(r => r.status === status);
    }
    if (priority) {
      filteredReleases = filteredReleases.filter(r => r.priority === priority);
    }
    if (application) {
      filteredReleases = filteredReleases.filter(r => 
        r.applicationName.toLowerCase().includes(application.toLowerCase())
      );
    }

    // Sort by creation date (newest first)
    filteredReleases.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      data: filteredReleases,
      total: filteredReleases.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch releases',
      error: error.message
    });
  }
});

// GET /api/releases/:id - Get specific release
router.get('/:id', (req, res) => {
  try {
    const release = releases.find(r => r.id === parseInt(req.params.id));
    if (!release) {
      return res.status(404).json({
        success: false,
        message: 'Release not found'
      });
    }

    res.json({
      success: true,
      data: release
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch release',
      error: error.message
    });
  }
});

// POST /api/releases - Create new release
router.post('/', (req, res) => {
  try {
    const {
      name,
      version,
      description,
      applicationId,
      applicationName,
      priority = 'medium',
      releaseType = 'minor',
      targetDate,
      tags = [],
      releaseNotes = { features: [], bugFixes: [], breaking: [] }
    } = req.body;

    // Validation
    if (!name || !version || !applicationId || !applicationName) {
      return res.status(400).json({
        success: false,
        message: 'Name, version, applicationId, and applicationName are required'
      });
    }

    const newRelease = {
      id: nextReleaseId++,
      name,
      version,
      description: description || '',
      applicationId,
      applicationName,
      createdBy: 'Current User', // In real app, get from auth
      createdAt: new Date().toISOString(),
      status: 'planned',
      priority,
      releaseType,
      targetDate: targetDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      rollbackAvailable: false,
      tags,
      pipeline: {
        stages: [
          {
            id: 'dev',
            name: 'Development',
            environment: 'development',
            status: 'pending',
            approvalRequired: false
          },
          {
            id: 'test',
            name: 'Testing',
            environment: 'testing',
            status: 'pending',
            approvalRequired: false
          },
          {
            id: 'staging',
            name: 'Staging',
            environment: 'staging',
            status: 'pending',
            approvalRequired: true,
            requiredApprovers: ['Team Lead']
          },
          {
            id: 'prod',
            name: 'Production',
            environment: 'production',
            status: 'pending',
            approvalRequired: true,
            requiredApprovers: ['Team Lead', 'Release Manager']
          }
        ]
      },
      deploymentHistory: [],
      releaseNotes,
      metrics: {
        deploymentFrequency: 'weekly',
        leadTime: 0,
        changeFailureRate: 0,
        recoveryTime: 0
      }
    };

    releases.push(newRelease);

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('releaseCreated', newRelease);
    }

    res.status(201).json({
      success: true,
      data: newRelease,
      message: 'Release created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create release',
      error: error.message
    });
  }
});

// PUT /api/releases/:id - Update release
router.put('/:id', (req, res) => {
  try {
    const releaseIndex = releases.findIndex(r => r.id === parseInt(req.params.id));
    if (releaseIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Release not found'
      });
    }

    const updatedRelease = {
      ...releases[releaseIndex],
      ...req.body,
      id: parseInt(req.params.id), // Preserve ID
      updatedAt: new Date().toISOString()
    };

    releases[releaseIndex] = updatedRelease;

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('releaseUpdated', updatedRelease);
    }

    res.json({
      success: true,
      data: updatedRelease,
      message: 'Release updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update release',
      error: error.message
    });
  }
});

// POST /api/releases/:id/deploy/:stage - Deploy to specific stage
router.post('/:id/deploy/:stage', (req, res) => {
  try {
    const releaseIndex = releases.findIndex(r => r.id === parseInt(req.params.id));
    if (releaseIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Release not found'
      });
    }

    const release = releases[releaseIndex];
    const stage = release.pipeline.stages.find(s => s.id === req.params.stage);
    
    if (!stage) {
      return res.status(404).json({
        success: false,
        message: 'Stage not found'
      });
    }

    if (stage.status === 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Deployment already in progress for this stage'
      });
    }

    // Start deployment
    stage.status = 'in_progress';
    stage.startedAt = new Date().toISOString();
    stage.deployedBy = 'Current User';
    
    releases[releaseIndex] = release;

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('deploymentStarted', {
        releaseId: release.id,
        releaseName: release.name,
        stage: stage.id,
        stageName: stage.name,
        environment: stage.environment
      });
    }

    // Simulate deployment completion after 5 seconds
    setTimeout(() => {
      const currentRelease = releases.find(r => r.id === parseInt(req.params.id));
      if (currentRelease) {
        const currentStage = currentRelease.pipeline.stages.find(s => s.id === req.params.stage);
        if (currentStage && currentStage.status === 'in_progress') {
          currentStage.status = 'completed';
          currentStage.deployedAt = new Date().toISOString();
          currentStage.duration = Math.floor(Math.random() * 300) + 60; // 1-5 minutes
          
          // Update release status if needed
          if (req.params.stage === 'prod') {
            currentRelease.status = 'completed';
            currentRelease.completedAt = new Date().toISOString();
            currentRelease.rollbackAvailable = true;
          } else if (currentRelease.status === 'planned') {
            currentRelease.status = 'in_progress';
          }

          if (io) {
            io.emit('deploymentCompleted', {
              releaseId: currentRelease.id,
              releaseName: currentRelease.name,
              stage: currentStage.id,
              stageName: currentStage.name,
              environment: currentStage.environment,
              duration: currentStage.duration
            });
            io.emit('releaseUpdated', currentRelease);
          }
        }
      }
    }, 5000);

    res.json({
      success: true,
      data: release,
      message: `Deployment to ${stage.name} started successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to start deployment',
      error: error.message
    });
  }
});

// POST /api/releases/:id/approve/:stage - Approve stage deployment
router.post('/:id/approve/:stage', (req, res) => {
  try {
    const releaseIndex = releases.findIndex(r => r.id === parseInt(req.params.id));
    if (releaseIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Release not found'
      });
    }

    const release = releases[releaseIndex];
    const stage = release.pipeline.stages.find(s => s.id === req.params.stage);
    
    if (!stage) {
      return res.status(404).json({
        success: false,
        message: 'Stage not found'
      });
    }

    if (!stage.approvalRequired) {
      return res.status(400).json({
        success: false,
        message: 'This stage does not require approval'
      });
    }

    // Approve stage
    stage.approver = 'Current User';
    stage.approvedAt = new Date().toISOString();
    
    releases[releaseIndex] = release;

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('releaseApproved', {
        releaseId: release.id,
        releaseName: release.name,
        stage: stage.id,
        stageName: stage.name,
        approver: stage.approver
      });
    }

    res.json({
      success: true,
      data: release,
      message: `${stage.name} stage approved successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to approve stage',
      error: error.message
    });
  }
});

// POST /api/releases/:id/rollback - Rollback release
router.post('/:id/rollback', (req, res) => {
  try {
    const releaseIndex = releases.findIndex(r => r.id === parseInt(req.params.id));
    if (releaseIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Release not found'
      });
    }

    const release = releases[releaseIndex];
    
    if (!release.rollbackAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Rollback not available for this release'
      });
    }

    // Start rollback process
    release.status = 'rolling_back';
    release.rollbackStartedAt = new Date().toISOString();
    release.rollbackBy = 'Current User';
    
    releases[releaseIndex] = release;

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('rollbackStarted', {
        releaseId: release.id,
        releaseName: release.name,
        version: release.version
      });
    }

    // Simulate rollback completion after 3 seconds
    setTimeout(() => {
      const currentRelease = releases.find(r => r.id === parseInt(req.params.id));
      if (currentRelease && currentRelease.status === 'rolling_back') {
        currentRelease.status = 'rolled_back';
        currentRelease.rollbackCompletedAt = new Date().toISOString();
        
        if (io) {
          io.emit('rollbackCompleted', {
            releaseId: currentRelease.id,
            releaseName: currentRelease.name,
            version: currentRelease.version
          });
          io.emit('releaseUpdated', currentRelease);
        }
      }
    }, 3000);

    res.json({
      success: true,
      data: release,
      message: 'Rollback initiated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to initiate rollback',
      error: error.message
    });
  }
});

// DELETE /api/releases/:id - Delete release
router.delete('/:id', (req, res) => {
  try {
    const releaseIndex = releases.findIndex(r => r.id === parseInt(req.params.id));
    if (releaseIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Release not found'
      });
    }

    const release = releases[releaseIndex];
    
    if (release.status === 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete release that is currently in progress'
      });
    }

    releases.splice(releaseIndex, 1);

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('releaseDeleted', { releaseId: parseInt(req.params.id) });
    }

    res.json({
      success: true,
      message: 'Release deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete release',
      error: error.message
    });
  }
});

// GET /api/releases/stats/dashboard - Get release dashboard statistics
router.get('/stats/dashboard', (req, res) => {
  try {
    const totalReleases = releases.length;
    const activeReleases = releases.filter(r => r.status === 'in_progress').length;
    const completedReleases = releases.filter(r => r.status === 'completed').length;
    const plannedReleases = releases.filter(r => r.status === 'planned').length;
    
    const avgLeadTime = releases.reduce((sum, r) => sum + (r.metrics?.leadTime || 0), 0) / totalReleases;
    const avgChangeFailureRate = releases.reduce((sum, r) => sum + (r.metrics?.changeFailureRate || 0), 0) / totalReleases;
    
    const releasesByPriority = {
      critical: releases.filter(r => r.priority === 'critical').length,
      high: releases.filter(r => r.priority === 'high').length,
      medium: releases.filter(r => r.priority === 'medium').length,
      low: releases.filter(r => r.priority === 'low').length
    };

    const recentActivity = releases
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(r => ({
        id: r.id,
        name: r.name,
        version: r.version,
        status: r.status,
        createdAt: r.createdAt
      }));

    res.json({
      success: true,
      data: {
        summary: {
          totalReleases,
          activeReleases,
          completedReleases,
          plannedReleases
        },
        metrics: {
          avgLeadTime: Math.round(avgLeadTime * 10) / 10,
          avgChangeFailureRate: Math.round(avgChangeFailureRate * 10) / 10
        },
        releasesByPriority,
        recentActivity
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
});

module.exports = router; 