const express = require('express');
const router = express.Router();

// In-memory storage (replace with database in production)
let policies = [
  {
    id: 'pol-001',
    name: 'Environment Security Standards',
    description: 'Security requirements for all environments including encryption, access controls, and network policies',
    category: 'security',
    severity: 'high',
    status: 'active',
    version: '2.1',
    createdAt: new Date('2024-01-15T10:00:00Z'),
    createdBy: 'Security Team',
    lastUpdated: new Date('2024-03-01T14:30:00Z'),
    requirements: [
      'TLS 1.3 encryption required',
      'Multi-factor authentication enabled',
      'Regular security scanning',
      'Access logging enabled'
    ],
    applicableEnvironments: ['production', 'staging'],
    complianceRate: 92,
    violationCount: 3
  },
  {
    id: 'pol-002', 
    name: 'Data Protection Compliance',
    description: 'GDPR and data privacy requirements for handling customer data',
    category: 'data_protection',
    severity: 'critical',
    status: 'active',
    version: '1.5',
    createdAt: new Date('2024-02-01T09:00:00Z'),
    createdBy: 'Legal Team',
    lastUpdated: new Date('2024-02-28T16:45:00Z'),
    requirements: [
      'Data encryption at rest and in transit',
      'Data retention policies enforced',
      'Right to be forgotten implemented',
      'Consent management system'
    ],
    applicableEnvironments: ['production'],
    complianceRate: 88,
    violationCount: 5
  },
  {
    id: 'pol-003',
    name: 'Resource Management Standards',
    description: 'Guidelines for optimal resource utilization and cost management',
    category: 'operations',
    severity: 'medium',
    status: 'active',
    version: '1.2',
    createdAt: new Date('2024-01-20T11:30:00Z'),
    createdBy: 'Operations Team',
    lastUpdated: new Date('2024-03-05T10:15:00Z'),
    requirements: [
      'CPU utilization thresholds',
      'Memory optimization guidelines',
      'Storage cleanup policies',
      'Automated scaling rules'
    ],
    applicableEnvironments: ['development', 'testing', 'staging', 'production'],
    complianceRate: 95,
    violationCount: 1
  }
];

let complianceScans = [
  {
    id: 'scan-001',
    environmentId: 'env-prod-001',
    environmentName: 'Production Web App',
    policyId: 'pol-001',
    policyName: 'Environment Security Standards',
    status: 'passed',
    score: 95,
    scanDate: new Date('2024-03-10T08:00:00Z'),
    findings: [],
    remediationRequired: false
  },
  {
    id: 'scan-002',
    environmentId: 'env-staging-001', 
    environmentName: 'Staging Environment',
    policyId: 'pol-002',
    policyName: 'Data Protection Compliance',
    status: 'failed',
    score: 65,
    scanDate: new Date('2024-03-10T09:30:00Z'),
    findings: [
      {
        severity: 'high',
        issue: 'Unencrypted database connections detected',
        recommendation: 'Enable SSL/TLS for all database connections'
      },
      {
        severity: 'medium', 
        issue: 'Missing data retention policy configuration',
        recommendation: 'Configure automated data cleanup based on retention rules'
      }
    ],
    remediationRequired: true
  }
];

let violations = [
  {
    id: 'viol-001',
    environmentId: 'env-prod-001',
    environmentName: 'Production Web App',
    policyId: 'pol-001',
    policyName: 'Environment Security Standards',
    severity: 'high',
    status: 'open',
    title: 'Outdated SSL Certificate',
    description: 'SSL certificate expires in 7 days and requires renewal',
    detectedAt: new Date('2024-03-08T15:30:00Z'),
    assignedTo: 'security-team@company.com',
    dueDate: new Date('2024-03-15T23:59:59Z'),
    tags: ['ssl', 'security', 'certificate']
  },
  {
    id: 'viol-002',
    environmentId: 'env-staging-001',
    environmentName: 'Staging Environment', 
    policyId: 'pol-002',
    policyName: 'Data Protection Compliance',
    severity: 'critical',
    status: 'in_progress',
    title: 'Unencrypted Personal Data Storage',
    description: 'Customer personal data found stored without encryption',
    detectedAt: new Date('2024-03-09T10:15:00Z'),
    assignedTo: 'data-protection@company.com',
    dueDate: new Date('2024-03-12T17:00:00Z'),
    tags: ['encryption', 'gdpr', 'personal-data'],
    remediationSteps: [
      'Identify all unencrypted data stores',
      'Implement field-level encryption',
      'Update data access procedures',
      'Verify compliance with updated scanning'
    ]
  }
];

let approvalWorkflows = [
  {
    id: 'approval-001',
    type: 'policy_exception',
    title: 'Temporary Security Policy Exception',
    description: 'Request to temporarily disable MFA for emergency maintenance window',
    requestedBy: 'ops-team@company.com',
    requestedAt: new Date('2024-03-09T14:20:00Z'),
    status: 'pending',
    priority: 'high',
    policyId: 'pol-001',
    environmentId: 'env-prod-001',
    justification: 'Emergency maintenance required to resolve critical security vulnerability',
    expiresAt: new Date('2024-03-10T06:00:00Z'),
    approvers: [
      { role: 'Security Manager', email: 'security-mgr@company.com', status: 'pending' },
      { role: 'Operations Director', email: 'ops-director@company.com', status: 'pending' }
    ]
  },
  {
    id: 'approval-002',
    type: 'environment_deployment',
    title: 'Production Deployment Approval',
    description: 'Deploy v2.1.0 release to production environment',
    requestedBy: 'dev-team@company.com',
    requestedAt: new Date('2024-03-10T09:45:00Z'),
    status: 'approved',
    priority: 'medium',
    environmentId: 'env-prod-001',
    releaseId: 'rel-v2.1.0',
    approvers: [
      { role: 'Security Manager', email: 'security-mgr@company.com', status: 'approved', approvedAt: new Date('2024-03-10T11:30:00Z') },
      { role: 'Product Manager', email: 'product-mgr@company.com', status: 'approved', approvedAt: new Date('2024-03-10T12:15:00Z') }
    ]
  }
];

let auditLogs = [
  {
    id: 'audit-001',
    timestamp: new Date('2024-03-10T14:30:00Z'),
    action: 'policy_updated',
    resource: 'Policy: Environment Security Standards',
    resourceId: 'pol-001',
    userId: 'security-admin@company.com',
    userRole: 'Security Administrator',
    details: 'Updated SSL/TLS requirements to version 1.3',
    ipAddress: '192.168.1.100',
    severity: 'medium'
  },
  {
    id: 'audit-002',
    timestamp: new Date('2024-03-10T13:15:00Z'),
    action: 'violation_created',
    resource: 'Violation: Outdated SSL Certificate',
    resourceId: 'viol-001',
    userId: 'system',
    userRole: 'Automated Scanner',
    details: 'Compliance scan detected SSL certificate expiring in 7 days',
    severity: 'high'
  },
  {
    id: 'audit-003',
    timestamp: new Date('2024-03-10T12:45:00Z'),
    action: 'approval_granted',
    resource: 'Approval: Production Deployment',
    resourceId: 'approval-002',
    userId: 'product-mgr@company.com',
    userRole: 'Product Manager',
    details: 'Approved deployment of release v2.1.0 to production',
    ipAddress: '192.168.1.105',
    severity: 'low'
  }
];

// Dashboard overview
router.get('/dashboard', (req, res) => {
  try {
    const summary = {
      totalPolicies: policies.length,
      activePolicies: policies.filter(p => p.status === 'active').length,
      averageComplianceRate: Math.round(policies.reduce((sum, p) => sum + p.complianceRate, 0) / policies.length),
      totalViolations: violations.length,
      openViolations: violations.filter(v => v.status === 'open').length,
      criticalViolations: violations.filter(v => v.severity === 'critical').length,
      pendingApprovals: approvalWorkflows.filter(a => a.status === 'pending').length,
      recentScans: complianceScans.length
    };

    const recentActivity = auditLogs
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 10);

    const complianceByCategory = policies.reduce((acc, policy) => {
      if (!acc[policy.category]) {
        acc[policy.category] = { total: 0, averageCompliance: 0, violations: 0 };
      }
      acc[policy.category].total++;
      acc[policy.category].averageCompliance += policy.complianceRate;
      acc[policy.category].violations += policy.violationCount;
      return acc;
    }, {});

    // Calculate averages
    Object.keys(complianceByCategory).forEach(category => {
      complianceByCategory[category].averageCompliance = Math.round(
        complianceByCategory[category].averageCompliance / complianceByCategory[category].total
      );
    });

    res.json({
      summary,
      recentActivity,
      complianceByCategory
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Policies management
router.get('/policies', (req, res) => {
  try {
    const { category, status, severity } = req.query;
    let filteredPolicies = [...policies];

    if (category && category !== 'all') {
      filteredPolicies = filteredPolicies.filter(p => p.category === category);
    }
    if (status && status !== 'all') {
      filteredPolicies = filteredPolicies.filter(p => p.status === status);
    }
    if (severity && severity !== 'all') {
      filteredPolicies = filteredPolicies.filter(p => p.severity === severity);
    }

    res.json(filteredPolicies);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch policies' });
  }
});

router.get('/policies/:id', (req, res) => {
  try {
    const policy = policies.find(p => p.id === req.params.id);
    if (!policy) {
      return res.status(404).json({ error: 'Policy not found' });
    }
    res.json(policy);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch policy' });
  }
});

router.post('/policies', (req, res) => {
  try {
    const newPolicy = {
      id: `pol-${Date.now()}`,
      ...req.body,
      createdAt: new Date(),
      lastUpdated: new Date(),
      version: '1.0',
      complianceRate: 0,
      violationCount: 0
    };

    policies.push(newPolicy);

    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('policyCreated', { policy: newPolicy });
    }

    res.status(201).json(newPolicy);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create policy' });
  }
});

router.put('/policies/:id', (req, res) => {
  try {
    const index = policies.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Policy not found' });
    }

    policies[index] = {
      ...policies[index],
      ...req.body,
      lastUpdated: new Date(),
      version: parseFloat(policies[index].version) + 0.1
    };

    // Add audit log
    auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date(),
      action: 'policy_updated',
      resource: `Policy: ${policies[index].name}`,
      resourceId: policies[index].id,
      userId: req.body.updatedBy || 'system',
      userRole: 'Administrator',
      details: 'Policy updated',
      severity: 'medium'
    });

    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('policyUpdated', { policy: policies[index] });
    }

    res.json(policies[index]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update policy' });
  }
});

router.delete('/policies/:id', (req, res) => {
  try {
    const index = policies.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Policy not found' });
    }

    const deletedPolicy = policies.splice(index, 1)[0];

    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('policyDeleted', { policyId: deletedPolicy.id });
    }

    res.json({ message: 'Policy deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete policy' });
  }
});

// Compliance scans
router.get('/scans', (req, res) => {
  try {
    const { status, environmentId } = req.query;
    let filteredScans = [...complianceScans];

    if (status && status !== 'all') {
      filteredScans = filteredScans.filter(s => s.status === status);
    }
    if (environmentId && environmentId !== 'all') {
      filteredScans = filteredScans.filter(s => s.environmentId === environmentId);
    }

    res.json(filteredScans.sort((a, b) => new Date(b.scanDate) - new Date(a.scanDate)));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch compliance scans' });
  }
});

router.post('/scans', (req, res) => {
  try {
    const newScan = {
      id: `scan-${Date.now()}`,
      ...req.body,
      scanDate: new Date()
    };

    complianceScans.push(newScan);

    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('complianceScanCompleted', { scan: newScan });
    }

    res.status(201).json(newScan);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create compliance scan' });
  }
});

// Violations management
router.get('/violations', (req, res) => {
  try {
    const { status, severity, environmentId } = req.query;
    let filteredViolations = [...violations];

    if (status && status !== 'all') {
      filteredViolations = filteredViolations.filter(v => v.status === status);
    }
    if (severity && severity !== 'all') {
      filteredViolations = filteredViolations.filter(v => v.severity === severity);
    }
    if (environmentId && environmentId !== 'all') {
      filteredViolations = filteredViolations.filter(v => v.environmentId === environmentId);
    }

    res.json(filteredViolations.sort((a, b) => new Date(b.detectedAt) - new Date(a.detectedAt)));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch violations' });
  }
});

router.put('/violations/:id/status', (req, res) => {
  try {
    const { status, assignedTo, resolution } = req.body;
    const violation = violations.find(v => v.id === req.params.id);
    
    if (!violation) {
      return res.status(404).json({ error: 'Violation not found' });
    }

    violation.status = status;
    if (assignedTo) violation.assignedTo = assignedTo;
    if (resolution) violation.resolution = resolution;
    if (status === 'resolved') violation.resolvedAt = new Date();

    // Add audit log
    auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date(),
      action: 'violation_updated',
      resource: `Violation: ${violation.title}`,
      resourceId: violation.id,
      userId: req.body.updatedBy || 'system',
      userRole: 'Administrator',
      details: `Violation status changed to ${status}`,
      severity: 'low'
    });

    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('violationUpdated', { violation });
    }

    res.json(violation);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update violation' });
  }
});

// Approval workflows
router.get('/approvals', (req, res) => {
  try {
    const { status, type, priority } = req.query;
    let filteredApprovals = [...approvalWorkflows];

    if (status && status !== 'all') {
      filteredApprovals = filteredApprovals.filter(a => a.status === status);
    }
    if (type && type !== 'all') {
      filteredApprovals = filteredApprovals.filter(a => a.type === type);
    }
    if (priority && priority !== 'all') {
      filteredApprovals = filteredApprovals.filter(a => a.priority === priority);
    }

    res.json(filteredApprovals.sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt)));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch approval workflows' });
  }
});

router.post('/approvals/:id/approve', (req, res) => {
  try {
    const { approverEmail, comments } = req.body;
    const approval = approvalWorkflows.find(a => a.id === req.params.id);
    
    if (!approval) {
      return res.status(404).json({ error: 'Approval workflow not found' });
    }

    const approver = approval.approvers.find(a => a.email === approverEmail);
    if (!approver) {
      return res.status(400).json({ error: 'Invalid approver' });
    }

    approver.status = 'approved';
    approver.approvedAt = new Date();
    if (comments) approver.comments = comments;

    // Check if all approvers have approved
    const allApproved = approval.approvers.every(a => a.status === 'approved');
    if (allApproved) {
      approval.status = 'approved';
      approval.approvedAt = new Date();
    }

    // Add audit log
    auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date(),
      action: 'approval_granted',
      resource: `Approval: ${approval.title}`,
      resourceId: approval.id,
      userId: approverEmail,
      userRole: approver.role,
      details: `Approval granted${comments ? ` with comments: ${comments}` : ''}`,
      severity: 'low'
    });

    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('approvalUpdated', { approval });
    }

    res.json(approval);
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve workflow' });
  }
});

router.post('/approvals/:id/reject', (req, res) => {
  try {
    const { approverEmail, reason } = req.body;
    const approval = approvalWorkflows.find(a => a.id === req.params.id);
    
    if (!approval) {
      return res.status(404).json({ error: 'Approval workflow not found' });
    }

    const approver = approval.approvers.find(a => a.email === approverEmail);
    if (!approver) {
      return res.status(400).json({ error: 'Invalid approver' });
    }

    approver.status = 'rejected';
    approver.rejectedAt = new Date();
    approver.rejectionReason = reason;

    approval.status = 'rejected';
    approval.rejectedAt = new Date();

    // Add audit log
    auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date(),
      action: 'approval_rejected',
      resource: `Approval: ${approval.title}`,
      resourceId: approval.id,
      userId: approverEmail,
      userRole: approver.role,
      details: `Approval rejected: ${reason}`,
      severity: 'medium'
    });

    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('approvalUpdated', { approval });
    }

    res.json(approval);
  } catch (error) {
    res.status(500).json({ error: 'Failed to reject workflow' });
  }
});

// Audit logs
router.get('/audit-logs', (req, res) => {
  try {
    const { action, severity, userId, startDate, endDate } = req.query;
    let filteredLogs = [...auditLogs];

    if (action && action !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.action === action);
    }
    if (severity && severity !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.severity === severity);
    }
    if (userId) {
      filteredLogs = filteredLogs.filter(log => log.userId.includes(userId));
    }
    if (startDate) {
      filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) >= new Date(startDate));
    }
    if (endDate) {
      filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) <= new Date(endDate));
    }

    res.json(filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

// Reports
router.get('/reports/compliance-summary', (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const report = {
      generatedAt: new Date(),
      period: { startDate, endDate },
      summary: {
        totalPolicies: policies.length,
        averageComplianceRate: Math.round(policies.reduce((sum, p) => sum + p.complianceRate, 0) / policies.length),
        totalViolations: violations.length,
        resolvedViolations: violations.filter(v => v.status === 'resolved').length,
        pendingViolations: violations.filter(v => v.status !== 'resolved').length
      },
      policyCompliance: policies.map(policy => ({
        name: policy.name,
        category: policy.category,
        complianceRate: policy.complianceRate,
        violationCount: policy.violationCount
      })),
      topViolations: violations
        .filter(v => v.severity === 'critical' || v.severity === 'high')
        .sort((a, b) => new Date(b.detectedAt) - new Date(a.detectedAt))
        .slice(0, 10)
    };

    res.json(report);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate compliance report' });
  }
});

module.exports = router; 