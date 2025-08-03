const express = require('express');
const { Op } = require('sequelize');
const { Service, Dependency, DependencyUpdate, VulnerabilityScan } = require('../models');
const router = express.Router();

// Dashboard overview
router.get('/dashboard', async (req, res) => {
  try {
    // Get service statistics
    const totalServices = await Service.count();
    const healthyServices = await Service.count({ where: { status: 'healthy' } });
    const warningServices = await Service.count({ where: { status: 'warning' } });
    const criticalServices = await Service.count({ where: { status: 'critical' } });

    // Get dependency statistics
    const totalDependencies = await Dependency.count();
    const vulnerableDependencies = await Dependency.count({
      where: {
        vulnerabilities: {
          [Op.ne]: '[]'
        }
      }
    });
    const outdatedDependencies = await Dependency.count({ where: { update_available: true } });

    // Get vulnerability statistics
    const dependencies = await Dependency.findAll();
    const totalVulnerabilities = dependencies.reduce((sum, d) => {
      const vulns = Array.isArray(d.vulnerabilities) ? d.vulnerabilities : JSON.parse(d.vulnerabilities || '[]');
      return sum + vulns.length;
    }, 0);
    
    const criticalVulnerabilities = dependencies.reduce((sum, d) => {
      const vulns = Array.isArray(d.vulnerabilities) ? d.vulnerabilities : JSON.parse(d.vulnerabilities || '[]');
      return sum + vulns.filter(v => v.severity === 'critical' || v.severity === 'high').length;
    }, 0);

    // Get update statistics
    const pendingUpdates = await DependencyUpdate.count({ where: { status: 'pending' } });
    const approvedUpdates = await DependencyUpdate.count({ where: { status: 'approved' } });
    const totalUpdates = await DependencyUpdate.count();

    const summary = {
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

    // Get recent activity (latest 10 items)
    const recentScans = await VulnerabilityScan.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      include: [{ model: Service, as: 'service', attributes: ['name'] }]
    });

    const recentUpdates = await DependencyUpdate.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      include: [{ model: Service, as: 'service', attributes: ['name'] }]
    });

    const recentActivity = [
      ...recentScans.map(scan => ({
        id: `scan-${scan.id}`,
        type: 'vulnerability_scan',
        message: `${scan.scan_type} scan ${scan.status} for ${scan.service_name}`,
        service: scan.service_name,
        timestamp: scan.created_at,
        severity: scan.vulnerabilities_found > 0 ? 'warning' : 'info'
      })),
      ...recentUpdates.map(update => ({
        id: `update-${update.id}`,
        type: 'dependency_update',
        message: `${update.dependency_name} update ${update.status} for ${update.service_name}`,
        service: update.service_name,
        timestamp: update.created_at,
        severity: update.priority === 'critical' ? 'critical' : 'medium'
      }))
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 10);

    const serviceHealth = await Service.findAll({
      attributes: ['id', 'name', 'status', 'metrics'],
      include: [
        { model: Dependency, as: 'dependencies', attributes: ['id'] }
      ]
    });

    res.json({
      summary,
      recentActivity,
      serviceHealth: serviceHealth.map(service => ({
        id: service.id,
        name: service.name,
        status: service.status,
        uptime: service.metrics?.uptime || 0,
        dependencyCount: service.dependencies?.length || 0,
        dependentCount: Array.isArray(service.dependents) ? service.dependents.length : 0
      }))
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dependency dashboard data' });
  }
});

// Services management
router.get('/services', async (req, res) => {
  try {
    const { status, type, environment } = req.query;
    const where = {};

    if (status && status !== 'all') {
      where.status = status;
    }
    if (type && type !== 'all') {
      where.type = type;
    }
    if (environment && environment !== 'all') {
      where.environment = environment;
    }

    const services = await Service.findAll({
      where,
      include: [
        { model: Dependency, as: 'dependencies', attributes: ['id'] }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json(services);
  } catch (error) {
    console.error('Services fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

router.get('/services/:id', async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id, {
      include: [
        { model: Dependency, as: 'dependencies' },
        { model: DependencyUpdate, as: 'updates' },
        { model: VulnerabilityScan, as: 'scans' }
      ]
    });

    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json(service);
  } catch (error) {
    console.error('Service fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch service details' });
  }
});

// Dependencies management
router.get('/dependencies', async (req, res) => {
  try {
    const { serviceId, type, vulnerable, outdated } = req.query;
    const where = {};

    if (serviceId && serviceId !== 'all') {
      where.service_id = serviceId;
    }
    if (type && type !== 'all') {
      where.dependency_type = type;
    }
    if (vulnerable === 'true') {
      where.vulnerabilities = {
        [Op.ne]: '[]'
      };
    }
    if (outdated === 'true') {
      where.update_available = true;
    }

    const dependencies = await Dependency.findAll({
      where,
      include: [{ model: Service, as: 'service', attributes: ['name', 'type'] }],
      order: [['created_at', 'DESC']]
    });

    res.json(dependencies);
  } catch (error) {
    console.error('Dependencies fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch dependencies' });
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

module.exports = router; 