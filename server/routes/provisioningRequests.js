const express = require('express');
const router = express.Router();

// In-memory storage for demo
let provisioningRequests = [
  {
    id: 1,
    name: 'Frontend Development Environment',
    description: 'React development environment for the new dashboard project',
    requestedBy: 'John Smith',
    team: 'Frontend Team',
    department: 'Engineering',
    purpose: 'Feature development and testing',
    priority: 'medium',
    environment: 'development',
    status: 'completed',
    approvalStatus: 'approved',
    approvedBy: 'Tech Lead',
    approvalComments: 'Approved for Q1 development cycle',
    estimatedCost: 85,
    estimatedDuration: '8-12 minutes',
    requestedAt: '2024-01-15T09:00:00Z',
    approvedAt: '2024-01-15T09:30:00Z',
    completedAt: '2024-01-15T10:15:00Z',
    resources: {
      cpu: 4,
      memory: 8,
      storage: 50,
      instances: 2
    },
    infrastructure: {
      provider: 'aws',
      region: 'us-east-1'
    },
    compliance: {
      securityLevel: 'medium',
      dataClassification: 'internal',
      requiresApproval: false
    },
    progress: 100
  },
  {
    id: 2,
    name: 'Production Analytics Pipeline',
    description: 'High-performance analytics environment for production data processing',
    requestedBy: 'Sarah Johnson',
    team: 'Data Engineering',
    department: 'Data',
    purpose: 'Real-time analytics and reporting',
    priority: 'high',
    environment: 'production',
    status: 'pending',
    approvalStatus: 'pending',
    estimatedCost: 420,
    estimatedDuration: '25-30 minutes',
    requestedAt: '2024-01-20T14:30:00Z',
    resources: {
      cpu: 16,
      memory: 64,
      storage: 500,
      instances: 4
    },
    infrastructure: {
      provider: 'aws',
      region: 'us-west-2'
    },
    compliance: {
      securityLevel: 'critical',
      dataClassification: 'confidential',
      requiresApproval: true
    }
  },
  {
    id: 3,
    name: 'Staging API Testing',
    description: 'Staging environment for API integration testing',
    requestedBy: 'Mike Chen',
    team: 'Backend Team',
    department: 'Engineering',
    purpose: 'API testing and integration validation',
    priority: 'medium',
    environment: 'staging',
    status: 'provisioning',
    approvalStatus: 'approved',
    approvedBy: 'DevOps Lead',
    approvalComments: 'Approved for staging deployment',
    estimatedCost: 150,
    estimatedDuration: '15-20 minutes',
    requestedAt: '2024-01-22T11:00:00Z',
    approvedAt: '2024-01-22T11:15:00Z',
    resources: {
      cpu: 8,
      memory: 16,
      storage: 100,
      instances: 3
    },
    infrastructure: {
      provider: 'aws',
      region: 'us-east-1'
    },
    compliance: {
      securityLevel: 'high',
      dataClassification: 'internal',
      requiresApproval: true
    },
    progress: 65,
    provisioningSteps: [
      {
        id: 'infra',
        name: 'Infrastructure Provisioning',
        description: 'Creating compute instances and networking',
        status: 'completed',
        duration: '8 minutes',
        startTime: '2024-01-22T12:00:00Z',
        endTime: '2024-01-22T12:08:00Z'
      },
      {
        id: 'software',
        name: 'Software Installation',
        description: 'Installing required software and dependencies',
        status: 'running',
        startTime: '2024-01-22T12:08:00Z'
      },
      {
        id: 'config',
        name: 'Configuration Setup',
        description: 'Applying configuration and security settings',
        status: 'pending'
      },
      {
        id: 'validation',
        name: 'Health Validation',
        description: 'Running health checks and validation tests',
        status: 'pending'
      }
    ]
  }
];

let nextRequestId = 4;

// Get all provisioning requests
router.get('/', (req, res) => {
  const { status, priority, department, environment } = req.query;
  let filteredRequests = [...provisioningRequests];
  
  if (status && status !== 'all') {
    filteredRequests = filteredRequests.filter(r => r.status === status);
  }
  
  if (priority) {
    filteredRequests = filteredRequests.filter(r => r.priority === priority);
  }
  
  if (department) {
    filteredRequests = filteredRequests.filter(r => r.department === department);
  }
  
  if (environment) {
    filteredRequests = filteredRequests.filter(r => r.environment === environment);
  }
  
  // Sort by most recent first
  filteredRequests.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  
  res.json(filteredRequests);
});

// Get request by ID
router.get('/:id', (req, res) => {
  const request = provisioningRequests.find(r => r.id === parseInt(req.params.id));
  if (!request) {
    return res.status(404).json({ error: 'Provisioning request not found' });
  }
  res.json(request);
});

// Create new provisioning request
router.post('/', (req, res) => {
  const newRequest = {
    id: nextRequestId++,
    ...req.body,
    requestedAt: new Date().toISOString(),
    status: req.body.compliance?.requiresApproval ? 'pending' : 'approved'
  };
  
  // Auto-approve non-production environments with low security
  if (newRequest.environment !== 'production' && newRequest.compliance.securityLevel !== 'critical') {
    newRequest.approvalStatus = 'approved';
    newRequest.approvedBy = 'Auto-approved';
    newRequest.approvedAt = new Date().toISOString();
    newRequest.status = 'approved';
  }
  
  provisioningRequests.push(newRequest);
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('provisioningRequestCreated', newRequest);
  }
  
  res.status(201).json(newRequest);
});

// Approve provisioning request
router.post('/:id/approve', (req, res) => {
  const requestIndex = provisioningRequests.findIndex(r => r.id === parseInt(req.params.id));
  if (requestIndex === -1) {
    return res.status(404).json({ error: 'Provisioning request not found' });
  }

  const request = provisioningRequests[requestIndex];
  if (request.status !== 'pending') {
    return res.status(400).json({ error: 'Request is not pending approval' });
  }

  provisioningRequests[requestIndex] = {
    ...request,
    status: 'approved',
    approvalStatus: 'approved',
    approvedBy: req.body.approvedBy || 'Current User',
    approvalComments: req.body.comments || '',
    approvedAt: new Date().toISOString()
  };
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('provisioningRequestApproved', provisioningRequests[requestIndex]);
  }
  
  res.json(provisioningRequests[requestIndex]);
});

// Reject provisioning request
router.post('/:id/reject', (req, res) => {
  const requestIndex = provisioningRequests.findIndex(r => r.id === parseInt(req.params.id));
  if (requestIndex === -1) {
    return res.status(404).json({ error: 'Provisioning request not found' });
  }

  const request = provisioningRequests[requestIndex];
  if (request.status !== 'pending') {
    return res.status(400).json({ error: 'Request is not pending approval' });
  }

  provisioningRequests[requestIndex] = {
    ...request,
    status: 'rejected',
    approvalStatus: 'rejected',
    rejectedBy: req.body.rejectedBy || 'Current User',
    rejectionComments: req.body.comments || '',
    rejectedAt: new Date().toISOString()
  };
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('provisioningRequestRejected', provisioningRequests[requestIndex]);
  }
  
  res.json(provisioningRequests[requestIndex]);
});

// Start provisioning
router.post('/:id/provision', async (req, res) => {
  const requestIndex = provisioningRequests.findIndex(r => r.id === parseInt(req.params.id));
  if (requestIndex === -1) {
    return res.status(404).json({ error: 'Provisioning request not found' });
  }

  const request = provisioningRequests[requestIndex];
  if (request.status !== 'approved') {
    return res.status(400).json({ error: 'Request must be approved before provisioning' });
  }

  // Initialize provisioning steps
  const provisioningSteps = [
    {
      id: 'infra',
      name: 'Infrastructure Provisioning',
      description: 'Creating compute instances, networking, and storage',
      status: 'pending',
      duration: '5-8 minutes'
    },
    {
      id: 'software',
      name: 'Software Installation',
      description: 'Installing required software, dependencies, and runtime environments',
      status: 'pending',
      duration: '3-6 minutes'
    },
    {
      id: 'config',
      name: 'Configuration Setup',
      description: 'Applying configuration, security policies, and environment variables',
      status: 'pending',
      duration: '2-4 minutes'
    },
    {
      id: 'validation',
      name: 'Health Validation',
      description: 'Running health checks, connectivity tests, and validation',
      status: 'pending',
      duration: '1-2 minutes'
    }
  ];

  // Update request status
  provisioningRequests[requestIndex] = {
    ...request,
    status: 'provisioning',
    progress: 0,
    provisioningSteps,
    provisioningStartedAt: new Date().toISOString()
  };

  const io = req.app.locals.io;
  if (io) {
    io.emit('provisioningStarted', {
      requestId: request.id,
      name: request.name,
      steps: provisioningSteps
    });
  }

  // Simulate provisioning process
  setTimeout(() => simulateProvisioningProgress(request.id, 0), 2000);
  
  res.json({
    message: 'Provisioning started successfully',
    request: provisioningRequests[requestIndex]
  });
});

// Simulate provisioning progress
function simulateProvisioningProgress(requestId, stepIndex) {
  const requestIndex = provisioningRequests.findIndex(r => r.id === requestId);
  if (requestIndex === -1) return;

  const request = provisioningRequests[requestIndex];
  const steps = [...request.provisioningSteps];
  const io = require('../index').io; // Get io instance

  if (stepIndex < steps.length) {
    // Start current step
    steps[stepIndex] = {
      ...steps[stepIndex],
      status: 'running',
      startTime: new Date().toISOString()
    };

    const progress = (stepIndex / steps.length) * 100;
    provisioningRequests[requestIndex] = {
      ...request,
      provisioningSteps: steps,
      progress: Math.round(progress)
    };

    if (io) {
      io.emit('provisioningProgress', {
        requestId,
        progress: Math.round(progress),
        steps,
        currentStep: steps[stepIndex]
      });
    }

    // Complete current step after random duration
    const duration = Math.random() * 3000 + 2000; // 2-5 seconds for demo
    setTimeout(() => {
      steps[stepIndex] = {
        ...steps[stepIndex],
        status: 'completed',
        endTime: new Date().toISOString()
      };

      const newProgress = ((stepIndex + 1) / steps.length) * 100;
      provisioningRequests[requestIndex] = {
        ...provisioningRequests[requestIndex],
        provisioningSteps: steps,
        progress: Math.round(newProgress)
      };

      if (io) {
        io.emit('provisioningProgress', {
          requestId,
          progress: Math.round(newProgress),
          steps,
          completedStep: steps[stepIndex]
        });
      }

      // Move to next step or complete
      if (stepIndex + 1 < steps.length) {
        setTimeout(() => simulateProvisioningProgress(requestId, stepIndex + 1), 1000);
      } else {
        // Complete provisioning
        setTimeout(() => completeProvisioning(requestId), 1000);
      }
    }, duration);
  }
}

// Complete provisioning
function completeProvisioning(requestId) {
  const requestIndex = provisioningRequests.findIndex(r => r.id === requestId);
  if (requestIndex === -1) return;

  const request = provisioningRequests[requestIndex];
  provisioningRequests[requestIndex] = {
    ...request,
    status: 'completed',
    progress: 100,
    completedAt: new Date().toISOString()
  };

  const io = require('../index').io;
  if (io) {
    io.emit('provisioningCompleted', {
      requestId,
      name: request.name,
      completedAt: new Date().toISOString()
    });
  }
}

// Get provisioning analytics
router.get('/analytics/dashboard', (req, res) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const recentRequests = provisioningRequests.filter(r => 
    new Date(r.requestedAt) >= thirtyDaysAgo
  );

  const analytics = {
    totalRequests: recentRequests.length,
    pendingApproval: recentRequests.filter(r => r.status === 'pending').length,
    inProgress: recentRequests.filter(r => r.status === 'provisioning').length,
    completed: recentRequests.filter(r => r.status === 'completed').length,
    failed: recentRequests.filter(r => r.status === 'failed').length,
    averageCost: recentRequests.reduce((sum, r) => sum + r.estimatedCost, 0) / recentRequests.length || 0,
    totalCost: recentRequests.filter(r => r.status === 'completed').reduce((sum, r) => sum + r.estimatedCost, 0),
    byEnvironment: {
      development: recentRequests.filter(r => r.environment === 'development').length,
      testing: recentRequests.filter(r => r.environment === 'testing').length,
      staging: recentRequests.filter(r => r.environment === 'staging').length,
      production: recentRequests.filter(r => r.environment === 'production').length
    },
    byDepartment: recentRequests.reduce((acc, r) => {
      acc[r.department] = (acc[r.department] || 0) + 1;
      return acc;
    }, {}),
    byProvider: recentRequests.reduce((acc, r) => {
      acc[r.infrastructure.provider] = (acc[r.infrastructure.provider] || 0) + 1;
      return acc;
    }, {}),
    approvalTime: {
      average: '2.3 hours',
      median: '1.5 hours',
      p95: '8.2 hours'
    },
    provisioningTime: {
      average: '12.5 minutes',
      median: '11.2 minutes',
      p95: '23.4 minutes'
    }
  };

  res.json(analytics);
});

// Update provisioning request
router.put('/:id', (req, res) => {
  const requestIndex = provisioningRequests.findIndex(r => r.id === parseInt(req.params.id));
  if (requestIndex === -1) {
    return res.status(404).json({ error: 'Provisioning request not found' });
  }

  provisioningRequests[requestIndex] = {
    ...provisioningRequests[requestIndex],
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('provisioningRequestUpdated', provisioningRequests[requestIndex]);
  }
  
  res.json(provisioningRequests[requestIndex]);
});

// Delete provisioning request
router.delete('/:id', (req, res) => {
  const requestIndex = provisioningRequests.findIndex(r => r.id === parseInt(req.params.id));
  if (requestIndex === -1) {
    return res.status(404).json({ error: 'Provisioning request not found' });
  }

  const request = provisioningRequests[requestIndex];
  if (request.status === 'provisioning') {
    return res.status(400).json({ error: 'Cannot delete request while provisioning is in progress' });
  }

  const deletedRequest = provisioningRequests.splice(requestIndex, 1)[0];
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('provisioningRequestDeleted', deletedRequest.id);
  }
  
  res.json({ message: 'Provisioning request deleted successfully' });
});

// Cancel provisioning
router.post('/:id/cancel', (req, res) => {
  const requestIndex = provisioningRequests.findIndex(r => r.id === parseInt(req.params.id));
  if (requestIndex === -1) {
    return res.status(404).json({ error: 'Provisioning request not found' });
  }

  const request = provisioningRequests[requestIndex];
  if (request.status !== 'provisioning') {
    return res.status(400).json({ error: 'Can only cancel requests that are currently provisioning' });
  }

  provisioningRequests[requestIndex] = {
    ...request,
    status: 'cancelled',
    cancelledBy: req.body.cancelledBy || 'Current User',
    cancelledAt: new Date().toISOString(),
    cancellationReason: req.body.reason || 'Cancelled by user'
  };

  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('provisioningCancelled', {
      requestId: request.id,
      name: request.name,
      cancelledBy: req.body.cancelledBy || 'Current User'
    });
  }

  res.json(provisioningRequests[requestIndex]);
});

module.exports = router; 