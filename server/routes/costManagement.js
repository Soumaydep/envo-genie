const express = require('express');
const router = express.Router();

// Mock data for cost management
let costData = {
  budgets: [
    {
      id: 1,
      name: 'Development Team Budget Q1 2024',
      department: 'Engineering',
      owner: 'Alice Johnson',
      totalBudget: 50000,
      spent: 32500,
      remaining: 17500,
      period: 'Q1 2024',
      status: 'active',
      createdAt: '2024-01-01T00:00:00.000Z',
      alerts: [
        {
          id: 1,
          type: 'threshold',
          message: '65% of budget consumed',
          severity: 'warning',
          triggeredAt: '2024-01-20T15:30:00.000Z'
        }
      ],
      environments: ['development', 'testing'],
      costBreakdown: {
        compute: 18500,
        storage: 8200,
        networking: 3800,
        other: 2000
      }
    },
    {
      id: 2,
      name: 'Production Infrastructure 2024',
      department: 'Operations',
      owner: 'Bob Wilson',
      totalBudget: 120000,
      spent: 89400,
      remaining: 30600,
      period: 'Annual 2024',
      status: 'active',
      createdAt: '2024-01-01T00:00:00.000Z',
      alerts: [
        {
          id: 2,
          type: 'projection',
          message: 'Projected to exceed budget by 15%',
          severity: 'critical',
          triggeredAt: '2024-01-22T09:15:00.000Z'
        }
      ],
      environments: ['production', 'staging'],
      costBreakdown: {
        compute: 45600,
        storage: 22800,
        networking: 15200,
        other: 5800
      }
    }
  ],
  resources: [
    {
      id: 1,
      name: 'Auth Service - Development',
      type: 'environment',
      provider: 'aws',
      region: 'us-east-1',
      owner: 'Alice Johnson',
      department: 'Engineering',
      status: 'running',
      createdAt: '2024-01-15T10:00:00.000Z',
      lastUpdated: '2024-01-23T14:30:00.000Z',
      resources: {
        compute: {
          instances: [
            { type: 't3.medium', count: 2, hourlyRate: 0.0464, dailyCost: 2.23 },
            { type: 't3.large', count: 1, hourlyRate: 0.0928, dailyCost: 2.23 }
          ],
          totalDailyCost: 4.46
        },
        storage: {
          volumes: [
            { type: 'gp3', size: 100, rate: 0.08, dailyCost: 0.27 },
            { type: 'gp3', size: 50, rate: 0.08, dailyCost: 0.13 }
          ],
          totalDailyCost: 0.40
        },
        networking: {
          dataTransfer: { gb: 250, rate: 0.09, dailyCost: 0.75 },
          loadBalancer: { count: 1, rate: 22.00, dailyCost: 0.73 },
          totalDailyCost: 1.48
        },
        other: {
          monitoring: { dailyCost: 0.25 },
          backup: { dailyCost: 0.15 },
          totalDailyCost: 0.40
        }
      },
      totalDailyCost: 6.74,
      monthlyProjection: 202.20,
      tags: ['development', 'auth-service', 'temporary'],
      optimizationRecommendations: [
        {
          type: 'rightsize',
          resource: 't3.large instance',
          suggestion: 'Consider downsizing to t3.medium',
          potentialSavings: 1.11,
          confidence: 'medium'
        }
      ]
    },
    {
      id: 2,
      name: 'Payment Gateway - Production',
      type: 'environment',
      provider: 'aws',
      region: 'us-west-2',
      owner: 'Bob Wilson',
      department: 'Operations',
      status: 'running',
      createdAt: '2024-01-01T00:00:00.000Z',
      lastUpdated: '2024-01-23T16:45:00.000Z',
      resources: {
        compute: {
          instances: [
            { type: 'm5.xlarge', count: 3, hourlyRate: 0.192, dailyCost: 13.82 },
            { type: 'c5.2xlarge', count: 2, hourlyRate: 0.34, dailyCost: 16.32 }
          ],
          totalDailyCost: 30.14
        },
        storage: {
          volumes: [
            { type: 'io2', size: 500, rate: 0.125, dailyCost: 2.08 },
            { type: 'gp3', size: 1000, rate: 0.08, dailyCost: 2.67 }
          ],
          totalDailyCost: 4.75
        },
        networking: {
          dataTransfer: { gb: 2500, rate: 0.09, dailyCost: 7.50 },
          loadBalancer: { count: 2, rate: 22.00, dailyCost: 1.47 },
          totalDailyCost: 8.97
        },
        other: {
          monitoring: { dailyCost: 1.25 },
          backup: { dailyCost: 0.85 },
          security: { dailyCost: 2.15 },
          totalDailyCost: 4.25
        }
      },
      totalDailyCost: 48.11,
      monthlyProjection: 1443.30,
      tags: ['production', 'payment-gateway', 'critical'],
      optimizationRecommendations: [
        {
          type: 'reserved',
          resource: 'm5.xlarge instances',
          suggestion: 'Purchase 1-year reserved instances',
          potentialSavings: 4.15,
          confidence: 'high'
        }
      ]
    }
  ],
  costTrends: {
    daily: [
      { date: '2024-01-17', total: 156.50, compute: 89.20, storage: 23.40, networking: 28.90, other: 15.00 },
      { date: '2024-01-18', total: 162.30, compute: 92.80, storage: 24.10, networking: 30.20, other: 15.20 },
      { date: '2024-01-19', total: 168.75, compute: 95.40, storage: 25.30, networking: 32.50, other: 15.55 },
      { date: '2024-01-20', total: 174.20, compute: 98.60, storage: 26.20, networking: 33.80, other: 15.60 },
      { date: '2024-01-21', total: 159.40, compute: 91.20, storage: 24.80, networking: 28.70, other: 14.70 },
      { date: '2024-01-22', total: 165.80, compute: 94.30, storage: 25.50, networking: 30.90, other: 15.10 },
      { date: '2024-01-23', total: 171.90, compute: 97.80, storage: 26.40, networking: 32.20, other: 15.50 }
    ],
    monthly: [
      { month: 'Oct 2023', total: 4250.80, budgetUsed: 0.85 },
      { month: 'Nov 2023', total: 4890.20, budgetUsed: 0.98 },
      { month: 'Dec 2023', total: 5120.40, budgetUsed: 1.02 },
      { month: 'Jan 2024', total: 5456.30, budgetUsed: 1.09 }
    ]
  },
  optimizations: [
    {
      id: 1,
      type: 'rightsize',
      resource: 'Development t3.large instances',
      currentCost: 66.96,
      optimizedCost: 33.48,
      savings: 33.48,
      confidence: 'medium',
      description: 'CPU utilization consistently below 30%',
      implementation: 'Resize to t3.medium instances',
      status: 'recommended'
    },
    {
      id: 2,
      type: 'reserved',
      resource: 'Production m5.xlarge instances',
      currentCost: 415.20,
      optimizedCost: 290.64,
      savings: 124.56,
      confidence: 'high',
      description: 'Long-running production workloads ideal for reserved instances',
      implementation: 'Purchase 1-year reserved instances with partial upfront',
      status: 'approved'
    },
    {
      id: 3,
      type: 'unused',
      resource: 'Orphaned EBS volumes',
      currentCost: 45.20,
      optimizedCost: 0,
      savings: 45.20,
      confidence: 'high',
      description: '5 unattached EBS volumes in us-east-1',
      implementation: 'Delete unused volumes after backup verification',
      status: 'pending'
    }
  ]
};

let nextBudgetId = 3;
let nextResourceId = 3;
let nextOptimizationId = 4;

// GET /api/cost-management/dashboard - Get cost dashboard overview
router.get('/dashboard', (req, res) => {
  try {
    const totalBudget = costData.budgets.reduce((sum, b) => sum + b.totalBudget, 0);
    const totalSpent = costData.budgets.reduce((sum, b) => sum + b.spent, 0);
    const totalRemaining = totalBudget - totalSpent;
    
    const currentMonthCosts = costData.costTrends.daily.reduce((sum, day) => sum + day.total, 0);
    const previousMonthCosts = costData.costTrends.monthly[costData.costTrends.monthly.length - 2]?.total || 0;
    const costChange = ((currentMonthCosts - previousMonthCosts) / previousMonthCosts * 100).toFixed(1);
    
    const totalOptimizationSavings = costData.optimizations.reduce((sum, opt) => sum + opt.savings, 0);
    
    const activeBudgets = costData.budgets.filter(b => b.status === 'active').length;
    const budgetsOverThreshold = costData.budgets.filter(b => (b.spent / b.totalBudget) > 0.8).length;
    
    res.json({
      success: true,
      data: {
        summary: {
          totalBudget,
          totalSpent,
          totalRemaining,
          utilizationPercentage: ((totalSpent / totalBudget) * 100).toFixed(1)
        },
        trends: {
          currentMonthCosts,
          previousMonthCosts,
          costChange: parseFloat(costChange)
        },
        optimizations: {
          totalSavings: totalOptimizationSavings,
          recommendationsCount: costData.optimizations.filter(o => o.status === 'recommended').length
        },
        alerts: {
          activeBudgets,
          budgetsOverThreshold,
          totalAlerts: costData.budgets.reduce((sum, b) => sum + b.alerts.length, 0)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cost dashboard',
      error: error.message
    });
  }
});

// GET /api/cost-management/budgets - Get all budgets
router.get('/budgets', (req, res) => {
  try {
    const { department, status } = req.query;
    let filteredBudgets = [...costData.budgets];

    if (department) {
      filteredBudgets = filteredBudgets.filter(b => 
        b.department.toLowerCase().includes(department.toLowerCase())
      );
    }
    if (status) {
      filteredBudgets = filteredBudgets.filter(b => b.status === status);
    }

    res.json({
      success: true,
      data: filteredBudgets,
      total: filteredBudgets.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch budgets',
      error: error.message
    });
  }
});

// POST /api/cost-management/budgets - Create new budget
router.post('/budgets', (req, res) => {
  try {
    const {
      name,
      department,
      owner,
      totalBudget,
      period,
      environments = []
    } = req.body;

    if (!name || !department || !owner || !totalBudget) {
      return res.status(400).json({
        success: false,
        message: 'Name, department, owner, and totalBudget are required'
      });
    }

    const newBudget = {
      id: nextBudgetId++,
      name,
      department,
      owner,
      totalBudget,
      spent: 0,
      remaining: totalBudget,
      period: period || 'Q1 2024',
      status: 'active',
      createdAt: new Date().toISOString(),
      alerts: [],
      environments,
      costBreakdown: {
        compute: 0,
        storage: 0,
        networking: 0,
        other: 0
      }
    };

    costData.budgets.push(newBudget);

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('budgetCreated', newBudget);
    }

    res.status(201).json({
      success: true,
      data: newBudget,
      message: 'Budget created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create budget',
      error: error.message
    });
  }
});

// GET /api/cost-management/resources - Get resource costs
router.get('/resources', (req, res) => {
  try {
    const { provider, department, type } = req.query;
    let filteredResources = [...costData.resources];

    if (provider) {
      filteredResources = filteredResources.filter(r => r.provider === provider);
    }
    if (department) {
      filteredResources = filteredResources.filter(r => 
        r.department.toLowerCase().includes(department.toLowerCase())
      );
    }
    if (type) {
      filteredResources = filteredResources.filter(r => r.type === type);
    }

    // Sort by cost (highest first)
    filteredResources.sort((a, b) => b.totalDailyCost - a.totalDailyCost);

    res.json({
      success: true,
      data: filteredResources,
      total: filteredResources.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch resources',
      error: error.message
    });
  }
});

// GET /api/cost-management/trends - Get cost trends
router.get('/trends', (req, res) => {
  try {
    const { period = 'daily' } = req.query;
    
    const trendsData = period === 'monthly' ? 
      costData.costTrends.monthly : 
      costData.costTrends.daily;

    res.json({
      success: true,
      data: trendsData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cost trends',
      error: error.message
    });
  }
});

// GET /api/cost-management/optimizations - Get optimization recommendations
router.get('/optimizations', (req, res) => {
  try {
    const { status, type } = req.query;
    let filteredOptimizations = [...costData.optimizations];

    if (status) {
      filteredOptimizations = filteredOptimizations.filter(o => o.status === status);
    }
    if (type) {
      filteredOptimizations = filteredOptimizations.filter(o => o.type === type);
    }

    // Sort by savings (highest first)
    filteredOptimizations.sort((a, b) => b.savings - a.savings);

    res.json({
      success: true,
      data: filteredOptimizations,
      totalPotentialSavings: filteredOptimizations.reduce((sum, o) => sum + o.savings, 0)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch optimizations',
      error: error.message
    });
  }
});

// POST /api/cost-management/optimizations/:id/approve - Approve optimization
router.post('/optimizations/:id/approve', (req, res) => {
  try {
    const optimizationIndex = costData.optimizations.findIndex(o => o.id === parseInt(req.params.id));
    if (optimizationIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Optimization not found'
      });
    }

    costData.optimizations[optimizationIndex].status = 'approved';
    costData.optimizations[optimizationIndex].approvedAt = new Date().toISOString();
    costData.optimizations[optimizationIndex].approvedBy = 'Current User';

    const optimization = costData.optimizations[optimizationIndex];

    // Emit socket event
    const io = req.app.locals.io;
    if (io) {
      io.emit('optimizationApproved', optimization);
    }

    res.json({
      success: true,
      data: optimization,
      message: 'Optimization approved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to approve optimization',
      error: error.message
    });
  }
});

// POST /api/cost-management/alerts - Create cost alert
router.post('/alerts', (req, res) => {
  try {
    const { budgetId, type, threshold, notificationEmail } = req.body;

    if (!budgetId || !type || !threshold) {
      return res.status(400).json({
        success: false,
        message: 'Budget ID, type, and threshold are required'
      });
    }

    const budgetIndex = costData.budgets.findIndex(b => b.id === budgetId);
    if (budgetIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    const newAlert = {
      id: Date.now(),
      type,
      threshold,
      notificationEmail: notificationEmail || 'admin@company.com',
      createdAt: new Date().toISOString(),
      status: 'active'
    };

    // In a real implementation, you would set up monitoring for this alert
    // For demo purposes, we'll just store the alert configuration

    res.status(201).json({
      success: true,
      data: newAlert,
      message: 'Cost alert created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create cost alert',
      error: error.message
    });
  }
});

// GET /api/cost-management/reports/export - Export cost report
router.get('/reports/export', (req, res) => {
  try {
    const { format = 'json', period = 'monthly' } = req.query;
    
    const reportData = {
      generatedAt: new Date().toISOString(),
      period,
      summary: {
        totalCosts: costData.costTrends.monthly.reduce((sum, m) => sum + m.total, 0),
        resourceCount: costData.resources.length,
        budgetCount: costData.budgets.length
      },
      budgets: costData.budgets,
      resources: costData.resources,
      trends: costData.costTrends[period],
      optimizations: costData.optimizations
    };

    if (format === 'csv') {
      // In a real implementation, you would convert to CSV format
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=cost-report.csv');
      res.send('CSV export functionality would be implemented here');
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=cost-report.json');
      res.json(reportData);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to export cost report',
      error: error.message
    });
  }
});

module.exports = router; 