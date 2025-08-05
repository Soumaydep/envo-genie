const express = require('express');
const router = express.Router();

// Try to import database models, fall back to in-memory data if not available
let Service, Dependency, DependencyUpdate, VulnerabilityScan, Op;
let useDatabase = false;

try {
  const models = require('../models');
  const sequelize = require('sequelize');
  Service = models.Service;
  Dependency = models.Dependency;
  DependencyUpdate = models.DependencyUpdate;
  VulnerabilityScan = models.VulnerabilityScan;
  Op = sequelize.Op;
  useDatabase = true;
  console.log('✅ Database models loaded successfully');
} catch (error) {
  console.warn('⚠️ Database models not available, using in-memory data');
  useDatabase = false;
}

// In-memory fallback data for development
const mockData = {
  services: [
    {
      id: 'srv-001',
      name: 'User Authentication Service',
      type: 'microservice',
      version: '2.1.4',
      status: 'healthy',
      environment: 'production',
      repository: 'https://github.com/company/auth-service',
      maintainer: 'auth-team@company.com',
      description: 'Handles user authentication, authorization, and session management',
      dependencies: ['srv-003', 'srv-005'],
      dependents: ['srv-002', 'srv-004', 'srv-006'],
      technologies: ['Node.js', 'Express', 'JWT', 'bcrypt'],
      last_deployed: new Date('2024-03-10T14:30:00Z'),
      metrics: {
        uptime: 99.8,
        responseTime: 85,
        errorRate: 0.02,
        requestsPerMinute: 1250
      }
    },
    {
      id: 'srv-002',
      name: 'API Gateway',
      type: 'gateway',
      version: '1.8.2',
      status: 'healthy',
      environment: 'production',
      repository: 'https://github.com/company/api-gateway',
      maintainer: 'platform-team@company.com',
      description: 'Central entry point for all API requests with routing and rate limiting',
      dependencies: ['srv-001', 'srv-004', 'srv-006'],
      dependents: ['external-clients'],
      technologies: ['Kong', 'Lua', 'PostgreSQL'],
      last_deployed: new Date('2024-03-08T11:20:00Z'),
      metrics: {
        uptime: 99.9,
        responseTime: 45,
        errorRate: 0.01,
        requestsPerMinute: 5800
      }
    },
    {
      id: 'srv-003',
      name: 'Database Service',
      type: 'database',
      version: '13.7',
      status: 'warning',
      environment: 'production',
      repository: 'https://github.com/company/db-config',
      maintainer: 'dba-team@company.com',
      description: 'Primary PostgreSQL database cluster with read replicas',
      dependencies: [],
      dependents: ['srv-001', 'srv-004', 'srv-006'],
      technologies: ['PostgreSQL', 'pgBouncer', 'WAL-E'],
      last_deployed: new Date('2024-03-05T09:00:00Z'),
      metrics: {
        uptime: 99.5,
        responseTime: 120,
        errorRate: 0.05,
        requestsPerMinute: 3200
      }
    }
  ],
  dependencies: [
    {
      id: 'dep-001',
      service_id: 'srv-001',
      service_name: 'User Authentication Service',
      dependency_type: 'package',
      name: 'express',
      version: '4.18.2',
      latest_version: '4.18.2',
      vulnerabilities: [],
      license: 'MIT',
      last_updated: new Date('2024-02-15T10:00:00Z'),
      update_available: false,
      criticality: 'high',
      usage: 'Web framework for API endpoints'
    },
    {
      id: 'dep-002',
      service_id: 'srv-001',
      service_name: 'User Authentication Service',
      dependency_type: 'package',
      name: 'jsonwebtoken',
      version: '8.5.1',
      latest_version: '9.0.0',
      vulnerabilities: [
        {
          id: 'CVE-2022-23529',
          severity: 'high',
          description: 'JWT signature verification bypass vulnerability',
          affectedVersions: '< 9.0.0',
          fixedIn: '9.0.0'
        }
      ],
      license: 'MIT',
      last_updated: new Date('2023-11-20T15:30:00Z'),
      update_available: true,
      criticality: 'critical',
      usage: 'JWT token generation and verification'
    }
  ],
  dependencyUpdates: [
    {
      id: 'update-001',
      service_id: 'srv-001',
      service_name: 'User Authentication Service',
      dependency_name: 'jsonwebtoken',
      from_version: '8.5.1',
      to_version: '9.0.0',
      update_type: 'major',
      status: 'pending',
      priority: 'critical',
      reason: 'Security vulnerability fix',
      estimated_effort: 'medium',
      breaking_changes: true,
      testing_required: true,
      rollback_plan: 'Available',
      created_at: new Date('2024-03-11T10:00:00Z'),
      scheduled_for: new Date('2024-03-15T14:00:00Z'),
      approved_by: null,
      impacted_services: ['srv-001'],
      migration_notes: 'Update JWT signing algorithm verification logic'
    }
  ],
  vulnerabilityScans: []
};

// Dashboard overview
router.get('/dashboard', async (req, res) => {
  try {
    let summary;

    if (useDatabase) {
      // Database implementation
      const totalServices = await Service.count();
      const healthyServices = await Service.count({ where: { status: 'healthy' } });
      const warningServices = await Service.count({ where: { status: 'warning' } });
      const criticalServices = await Service.count({ where: { status: 'critical' } });

      const totalDependencies = await Dependency.count();
      const vulnerableDependencies = await Dependency.count({
        where: {
          vulnerabilities: { [Op.ne]: '[]' }
        }
      });
      const outdatedDependencies = await Dependency.count({ where: { update_available: true } });

      const dependencies = await Dependency.findAll();
      const totalVulnerabilities = dependencies.reduce((sum, d) => {
        const vulns = Array.isArray(d.vulnerabilities) ? d.vulnerabilities : JSON.parse(d.vulnerabilities || '[]');
        return sum + vulns.length;
      }, 0);

      const criticalVulnerabilities = dependencies.reduce((sum, d) => {
        const vulns = Array.isArray(d.vulnerabilities) ? d.vulnerabilities : JSON.parse(d.vulnerabilities || '[]');
        return sum + vulns.filter(v => v.severity === 'critical' || v.severity === 'high').length;
      }, 0);

      const pendingUpdates = await DependencyUpdate.count({ where: { status: 'pending' } });
      const approvedUpdates = await DependencyUpdate.count({ where: { status: 'approved' } });
      const totalUpdates = await DependencyUpdate.count();

      summary = {
        services: {
          total: totalServices,
          healthy: healthyServices,
          warning: warningServices,
          critical: criticalServices,
          healthPercentage: totalServices > 0 ? Math.round((healthyServices / totalServices) * 100) : 0
        },
        dependencies: {
          total: totalDependencies,
          vulnerable: vulnerableDependencies,
          outdated: outdatedDependencies,
          upToDate: totalDependencies - outdatedDependencies
        },
        vulnerabilities: {
          total: totalVulnerabilities,
          critical: criticalVulnerabilities,
          medium: totalVulnerabilities - criticalVulnerabilities
        },
        updates: {
          pending: pendingUpdates,
          approved: approvedUpdates,
          total: totalUpdates
        }
      };
    } else {
      // In-memory fallback implementation
      const totalServices = mockData.services.length;
      const healthyServices = mockData.services.filter(s => s.status === 'healthy').length;
      const warningServices = mockData.services.filter(s => s.status === 'warning').length;
      const criticalServices = mockData.services.filter(s => s.status === 'critical').length;

      const totalDependencies = mockData.dependencies.length;
      const vulnerableDependencies = mockData.dependencies.filter(d => d.vulnerabilities.length > 0).length;
      const outdatedDependencies = mockData.dependencies.filter(d => d.update_available).length;

      const totalVulnerabilities = mockData.dependencies.reduce((sum, d) => sum + d.vulnerabilities.length, 0);
      const criticalVulnerabilities = mockData.dependencies.reduce((sum, d) => 
        sum + d.vulnerabilities.filter(v => v.severity === 'critical' || v.severity === 'high').length, 0
      );

      const pendingUpdates = mockData.dependencyUpdates.filter(u => u.status === 'pending').length;
      const approvedUpdates = mockData.dependencyUpdates.filter(u => u.status === 'approved').length;

      summary = {
        services: {
          total: totalServices,
          healthy: healthyServices,
          warning: warningServices,
          critical: criticalServices,
          healthPercentage: totalServices > 0 ? Math.round((healthyServices / totalServices) * 100) : 0
        },
        dependencies: {
          total: totalDependencies,
          vulnerable: vulnerableDependencies,
          outdated: outdatedDependencies,
          upToDate: totalDependencies - outdatedDependencies
        },
        vulnerabilities: {
          total: totalVulnerabilities,
          critical: criticalVulnerabilities,
          medium: totalVulnerabilities - criticalVulnerabilities
        },
        updates: {
          pending: pendingUpdates,
          approved: approvedUpdates,
          total: mockData.dependencyUpdates.length
        }
      };
    }

    // Get recent activity
    const recentActivity = [
      {
        id: 'act-001',
        type: 'vulnerability_detected',
        message: 'Critical vulnerability detected in jsonwebtoken package',
        service: 'User Authentication Service',
        timestamp: new Date('2024-03-11T10:30:00Z'),
        severity: 'critical'
      },
      {
        id: 'act-002',
        type: 'update_approved',
        message: 'JWT update approved for deployment',
        service: 'User Authentication Service',
        timestamp: new Date('2024-03-09T16:30:00Z'),
        severity: 'medium'
      },
      {
        id: 'act-003',
        type: 'dependency_updated',
        message: 'FastAPI updated in User Profile Service',
        service: 'Database Service',
        timestamp: new Date('2024-03-05T14:20:00Z'),
        severity: 'low'
      }
    ];

    const serviceHealth = mockData.services.map(service => ({
      id: service.id,
      name: service.name,
      status: service.status,
      uptime: service.metrics.uptime,
      dependencyCount: Array.isArray(service.dependencies) ? service.dependencies.length : 0,
      dependentCount: Array.isArray(service.dependents) ? service.dependents.length : 0
    }));

    res.json({
      summary,
      recentActivity,
      serviceHealth,
      mode: useDatabase ? 'database' : 'development'
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dependency dashboard data' });
  }
});

// Services management
router.get('/services', async (req, res) => {
  try {
    if (useDatabase) {
      const { status, type, environment } = req.query;
      const where = {};
      if (status && status !== 'all') where.status = status;
      if (type && type !== 'all') where.type = type;
      if (environment && environment !== 'all') where.environment = environment;

      const services = await Service.findAll({
        where,
        include: [{ model: Dependency, as: 'dependencies', attributes: ['id'] }],
        order: [['created_at', 'DESC']]
      });
      res.json(services);
    } else {
      // Filter mock data
      let filteredServices = [...mockData.services];
      const { status, type, environment } = req.query;
      
      if (status && status !== 'all') {
        filteredServices = filteredServices.filter(s => s.status === status);
      }
      if (type && type !== 'all') {
        filteredServices = filteredServices.filter(s => s.type === type);
      }
      if (environment && environment !== 'all') {
        filteredServices = filteredServices.filter(s => s.environment === environment);
      }
      
      res.json(filteredServices);
    }
  } catch (error) {
    console.error('Services fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

router.get('/services/:id', async (req, res) => {
  try {
    const service = mockData.services.find(s => s.id === req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json(service);
  } catch (error) {
    console.error('Service fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch service details' });
  }
});



// Vulnerability management
router.get('/vulnerabilities', async (req, res) => {
  try {
    const { serviceId, severity } = req.query;
    const where = {};

    if (serviceId && serviceId !== 'all') {
      where.service_id = serviceId;
    }

    const dependencies = await Dependency.findAll({
      where,
      include: [{ model: Service, as: 'service', attributes: ['name'] }]
    });

    let allVulnerabilities = [];
    dependencies.forEach(dep => {
      const vulns = Array.isArray(dep.vulnerabilities) ? dep.vulnerabilities : JSON.parse(dep.vulnerabilities || '[]');
      vulns.forEach(vuln => {
        allVulnerabilities.push({
          ...vuln,
          dependencyId: dep.id,
          dependencyName: dep.name,
          dependencyVersion: dep.version,
          serviceId: dep.service_id,
          serviceName: dep.service_name
        });
      });
    });

    if (severity && severity !== 'all') {
      allVulnerabilities = allVulnerabilities.filter(v => v.severity === severity);
    }

    res.json(allVulnerabilities);
  } catch (error) {
    console.error('Vulnerabilities fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch vulnerabilities' });
  }
});

router.post('/vulnerabilities/scan', async (req, res) => {
  try {
    const { serviceId, scanType = 'dependency' } = req.body;
    
    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    const newScan = await VulnerabilityScan.create({
      service_id: serviceId,
      service_name: service.name,
      scan_type: scanType,
      status: 'running',
      started_at: new Date(),
      vulnerabilities_found: 0,
      critical_count: 0,
      high_count: 0,
      medium_count: 0,
      low_count: 0,
      findings: []
    });

    // Emit real-time update for scan start
    const io = req.app.locals.io;
    if (io) {
      io.emit('vulnerabilityScanStarted', { scan: newScan });
    }

    // Simulate scan completion after 5 seconds
    setTimeout(async () => {
      try {
        const scan = await VulnerabilityScan.findByPk(newScan.id);
        if (scan) {
          const serviceDeps = await Dependency.findAll({ where: { service_id: serviceId } });
          const findings = [];
          
          serviceDeps.forEach(dep => {
            const vulns = Array.isArray(dep.vulnerabilities) ? dep.vulnerabilities : JSON.parse(dep.vulnerabilities || '[]');
            vulns.forEach(vuln => {
              findings.push({
                dependency: dep.name,
                version: dep.version,
                vulnerabilityId: vuln.id,
                severity: vuln.severity,
                description: vuln.description
              });
            });
          });

          await scan.update({
            status: 'completed',
            completed_at: new Date(),
            findings: findings,
            vulnerabilities_found: findings.length,
            critical_count: findings.filter(f => f.severity === 'critical').length,
            high_count: findings.filter(f => f.severity === 'high').length,
            medium_count: findings.filter(f => f.severity === 'medium').length,
            low_count: findings.filter(f => f.severity === 'low').length
          });

          // Emit real-time update for scan completion
          if (io) {
            io.emit('vulnerabilityScanCompleted', { scan });
          }
        }
      } catch (error) {
        console.error('Scan completion error:', error);
      }
    }, 5000);

    res.status(201).json(newScan);
  } catch (error) {
    console.error('Scan creation error:', error);
    res.status(500).json({ error: 'Failed to start vulnerability scan' });
  }
});

// Dependency updates
router.get('/updates', async (req, res) => {
  try {
    const { status, priority, serviceId } = req.query;
    const where = {};

    if (status && status !== 'all') {
      where.status = status;
    }
    if (priority && priority !== 'all') {
      where.priority = priority;
    }
    if (serviceId && serviceId !== 'all') {
      where.service_id = serviceId;
    }

    const updates = await DependencyUpdate.findAll({
      where,
      include: [{ model: Service, as: 'service', attributes: ['name', 'type'] }],
      order: [['created_at', 'DESC']]
    });

    res.json(updates);
  } catch (error) {
    console.error('Updates fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch dependency updates' });
  }
});

router.post('/updates', async (req, res) => {
  try {
    const service = await Service.findByPk(req.body.serviceId);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    const newUpdate = await DependencyUpdate.create({
      ...req.body,
      service_name: service.name,
      status: 'pending',
      approved_by: null
    });

    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('dependencyUpdateCreated', { update: newUpdate });
    }

    res.status(201).json(newUpdate);
  } catch (error) {
    console.error('Update creation error:', error);
    res.status(500).json({ error: 'Failed to create dependency update' });
  }
});

router.put('/updates/:id/approve', async (req, res) => {
  try {
    const { approvedBy, scheduledFor } = req.body;
    const update = await DependencyUpdate.findByPk(req.params.id);
    
    if (!update) {
      return res.status(404).json({ error: 'Update not found' });
    }

    await update.update({
      status: 'approved',
      approved_by: approvedBy,
      scheduled_for: scheduledFor ? new Date(scheduledFor) : null
    });

    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('dependencyUpdateApproved', { update });
    }

    res.json(update);
  } catch (error) {
    console.error('Update approval error:', error);
    res.status(500).json({ error: 'Failed to approve dependency update' });
  }
});

// Impact analysis
router.get('/impact-analysis/:serviceId', async (req, res) => {
  try {
    const serviceId = req.params.serviceId;
    const service = await Service.findByPk(serviceId);
    
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    // Find services that depend on this service
    const dependentServices = await Service.findAll({
      where: {
        dependencies: {
          [Op.contains]: [serviceId]
        }
      }
    });

    // Find indirect dependents
    const indirectDependents = [];
    for (const depService of dependentServices) {
      const indirectServices = await Service.findAll({
        where: {
          dependencies: {
            [Op.contains]: [depService.id]
          },
          id: {
            [Op.ne]: serviceId
          }
        }
      });
      indirectDependents.push(...indirectServices);
    }

    const impactAnalysis = {
      service: {
        id: service.id,
        name: service.name,
        type: service.type,
        criticality: Array.isArray(service.dependencies) && service.dependencies.length > 3 ? 'high' : 'medium'
      },
      directImpact: {
        count: dependentServices.length,
        services: dependentServices.map(s => ({ ...s.dataValues, impact: 'high' }))
      },
      indirectImpact: {
        count: indirectDependents.length,
        services: indirectDependents.map(s => ({ ...s.dataValues, impact: 'medium' }))
      },
      totalImpactedServices: dependentServices.length + indirectDependents.length,
      riskLevel: dependentServices.length > 2 ? 'high' : dependentServices.length > 0 ? 'medium' : 'low',
      recommendations: [
        'Schedule changes during maintenance window',
        'Implement gradual rollout strategy',
        'Prepare rollback plan',
        'Monitor dependent services closely'
      ]
    };

    res.json(impactAnalysis);
  } catch (error) {
    console.error('Impact analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze service impact' });
  }
});

// Service dependency graph
router.get('/dependency-graph', async (req, res) => {
  try {
    const services = await Service.findAll({
      attributes: ['id', 'name', 'type', 'status', 'version', 'dependencies']
    });

    const nodes = services.map(service => ({
      id: service.id,
      name: service.name,
      type: service.type,
      status: service.status,
      version: service.version,
      group: service.type
    }));

    const links = [];
    services.forEach(service => {
      const deps = Array.isArray(service.dependencies) ? service.dependencies : JSON.parse(service.dependencies || '[]');
      deps.forEach(depId => {
        links.push({
          source: service.id,
          target: depId,
          type: 'depends_on'
        });
      });
    });

    res.json({ nodes, links });
  } catch (error) {
    console.error('Dependency graph error:', error);
    res.status(500).json({ error: 'Failed to generate dependency graph' });
  }
});

// Simplified routes for other endpoints
router.get('/dependencies', (req, res) => {
  res.json(mockData.dependencies);
});

router.get('/vulnerabilities', (req, res) => {
  let allVulnerabilities = [];
  mockData.dependencies.forEach(dep => {
    dep.vulnerabilities.forEach(vuln => {
      allVulnerabilities.push({
        ...vuln,
        dependencyId: dep.id,
        dependencyName: dep.name,
        dependencyVersion: dep.version,
        serviceId: dep.service_id,
        serviceName: dep.service_name
      });
    });
  });
  res.json(allVulnerabilities);
});

router.post('/vulnerabilities/scan', (req, res) => {
  const { serviceId, scanType = 'dependency' } = req.body;
  
  const newScan = {
    id: `scan-${Date.now()}`,
    service_id: serviceId,
    service_name: mockData.services.find(s => s.id === serviceId)?.name || 'Unknown Service',
    scan_type: scanType,
    status: 'running',
    started_at: new Date(),
    vulnerabilities_found: 0,
    findings: []
  };

  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('vulnerabilityScanStarted', { scan: newScan });
    
    // Simulate scan completion
    setTimeout(() => {
      const completedScan = { ...newScan, status: 'completed', completed_at: new Date() };
      io.emit('vulnerabilityScanCompleted', { scan: completedScan });
    }, 3000);
  }

  res.status(201).json(newScan);
});

router.get('/updates', (req, res) => {
  res.json(mockData.dependencyUpdates);
});

router.post('/updates', (req, res) => {
  const newUpdate = {
    id: `update-${Date.now()}`,
    ...req.body,
    service_name: mockData.services.find(s => s.id === req.body.serviceId)?.name || 'Unknown Service',
    status: 'pending',
    created_at: new Date()
  };

  mockData.dependencyUpdates.push(newUpdate);

  const io = req.app.locals.io;
  if (io) {
    io.emit('dependencyUpdateCreated', { update: newUpdate });
  }

  res.status(201).json(newUpdate);
});

router.put('/updates/:id/approve', (req, res) => {
  const update = mockData.dependencyUpdates.find(u => u.id === req.params.id);
  if (!update) {
    return res.status(404).json({ error: 'Update not found' });
  }

  update.status = 'approved';
  update.approved_by = req.body.approvedBy;

  const io = req.app.locals.io;
  if (io) {
    io.emit('dependencyUpdateApproved', { update });
  }

  res.json(update);
});

module.exports = router; 