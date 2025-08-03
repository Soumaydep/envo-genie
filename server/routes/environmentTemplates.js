const express = require('express');
const router = express.Router();

// In-memory storage for demo (replace with database in production)
let templates = [
  {
    id: 1,
    name: 'React + Node.js Web App',
    description: 'Full-stack web application with React frontend and Node.js backend',
    category: 'fullstack',
    technology: ['React', 'Node.js', 'Express', 'MongoDB', 'Docker'],
    resources: {
      cpu: '2 vCPU',
      memory: '4 GB',
      storage: '20 GB',
      instances: 2
    },
    configuration: {
      nodeVersion: '18.x',
      reactVersion: '18.x',
      port: 3000,
      environment: 'development'
    },
    estimatedCost: 85,
    createdBy: 'Admin',
    createdAt: '2024-01-01T00:00:00Z',
    usageCount: 15,
    isActive: true
  },
  {
    id: 2,
    name: 'PostgreSQL Database',
    description: 'Production-ready PostgreSQL database with backup and monitoring',
    category: 'database',
    technology: ['PostgreSQL', 'pgAdmin', 'Prometheus', 'Grafana'],
    resources: {
      cpu: '4 vCPU',
      memory: '8 GB',
      storage: '100 GB',
      instances: 1
    },
    configuration: {
      version: '15.x',
      maxConnections: 100,
      sharedBuffers: '2GB',
      backupSchedule: 'daily'
    },
    estimatedCost: 120,
    createdBy: 'DBA Team',
    createdAt: '2024-01-05T00:00:00Z',
    usageCount: 8,
    isActive: true
  },
  {
    id: 3,
    name: 'Microservice API',
    description: 'Containerized microservice with auto-scaling and load balancing',
    category: 'microservice',
    technology: ['Docker', 'Kubernetes', 'Java', 'Spring Boot', 'Redis'],
    resources: {
      cpu: '1 vCPU',
      memory: '2 GB',
      storage: '10 GB',
      instances: 3
    },
    configuration: {
      javaVersion: '17',
      springBootVersion: '3.x',
      autoScaling: true,
      minInstances: 2,
      maxInstances: 10
    },
    estimatedCost: 90,
    createdBy: 'DevOps Team',
    createdAt: '2024-01-10T00:00:00Z',
    usageCount: 22,
    isActive: true
  },
  {
    id: 4,
    name: 'Analytics Pipeline',
    description: 'Data analytics pipeline with ETL processing and visualization',
    category: 'analytics',
    technology: ['Apache Spark', 'Kafka', 'Elasticsearch', 'Kibana', 'Python'],
    resources: {
      cpu: '8 vCPU',
      memory: '16 GB',
      storage: '200 GB',
      instances: 4
    },
    configuration: {
      sparkVersion: '3.x',
      pythonVersion: '3.9',
      kafkaPartitions: 12,
      esNodes: 3
    },
    estimatedCost: 280,
    createdBy: 'Data Team',
    createdAt: '2024-01-15T00:00:00Z',
    usageCount: 5,
    isActive: true
  }
];

let nextTemplateId = 5;

// Get all templates
router.get('/', (req, res) => {
  const { category } = req.query;
  let filteredTemplates = templates.filter(t => t.isActive);
  
  if (category && category !== 'all') {
    filteredTemplates = filteredTemplates.filter(t => t.category === category);
  }
  
  res.json(filteredTemplates);
});

// Get template by ID
router.get('/:id', (req, res) => {
  const template = templates.find(t => t.id === parseInt(req.params.id));
  if (!template) {
    return res.status(404).json({ error: 'Template not found' });
  }
  res.json(template);
});

// Create new template
router.post('/', (req, res) => {
  const newTemplate = {
    id: nextTemplateId++,
    ...req.body,
    createdAt: new Date().toISOString(),
    usageCount: 0,
    isActive: true
  };
  
  templates.push(newTemplate);
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('templateCreated', newTemplate);
  }
  
  res.status(201).json(newTemplate);
});

// Update template
router.put('/:id', (req, res) => {
  const templateIndex = templates.findIndex(t => t.id === parseInt(req.params.id));
  if (templateIndex === -1) {
    return res.status(404).json({ error: 'Template not found' });
  }

  templates[templateIndex] = { 
    ...templates[templateIndex], 
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('templateUpdated', templates[templateIndex]);
  }
  
  res.json(templates[templateIndex]);
});

// Delete template
router.delete('/:id', (req, res) => {
  const templateIndex = templates.findIndex(t => t.id === parseInt(req.params.id));
  if (templateIndex === -1) {
    return res.status(404).json({ error: 'Template not found' });
  }

  const deletedTemplate = templates.splice(templateIndex, 1)[0];
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('templateDeleted', deletedTemplate.id);
  }
  
  res.json({ message: 'Template deleted successfully' });
});

// Clone template (provision environment from template)
router.post('/:id/clone', async (req, res) => {
  const template = templates.find(t => t.id === parseInt(req.params.id));
  if (!template) {
    return res.status(404).json({ error: 'Template not found' });
  }

  try {
    // Simulate environment provisioning
    const provisionedEnvironment = {
      id: Date.now(),
      name: `${template.name} - ${Date.now()}`,
      templateId: template.id,
      status: 'provisioning',
      resources: template.resources,
      configuration: template.configuration,
      estimatedCost: template.estimatedCost,
      provisionedAt: new Date().toISOString(),
      provisionedBy: req.body.provisionedBy || 'Current User'
    };

    // Increment usage count
    template.usageCount++;
    
    // Simulate async provisioning
    setTimeout(() => {
      provisionedEnvironment.status = 'running';
      const io = req.app.locals.io;
      if (io) {
        io.emit('environmentProvisioned', provisionedEnvironment);
      }
    }, 2000);

    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('templateUsed', { templateId: template.id, usageCount: template.usageCount });
      io.emit('provisioningStarted', provisionedEnvironment);
    }
    
    res.status(201).json({
      message: 'Environment provisioning started',
      environment: provisionedEnvironment
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to provision environment' });
  }
});

// Get template usage statistics
router.get('/:id/stats', (req, res) => {
  const template = templates.find(t => t.id === parseInt(req.params.id));
  if (!template) {
    return res.status(404).json({ error: 'Template not found' });
  }

  // Simulate usage statistics
  const stats = {
    templateId: template.id,
    totalUsage: template.usageCount,
    lastUsed: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    avgProvisionTime: '3.2 minutes',
    successRate: '98.5%',
    totalCostSaved: template.usageCount * 50, // Estimated cost savings
    popularConfigurations: [
      { config: 'development', count: Math.floor(template.usageCount * 0.6) },
      { config: 'staging', count: Math.floor(template.usageCount * 0.3) },
      { config: 'production', count: Math.floor(template.usageCount * 0.1) }
    ]
  };

  res.json(stats);
});

// Validate template configuration
router.post('/:id/validate', (req, res) => {
  const template = templates.find(t => t.id === parseInt(req.params.id));
  if (!template) {
    return res.status(404).json({ error: 'Template not found' });
  }

  // Simulate validation
  const validation = {
    isValid: true,
    warnings: [],
    errors: [],
    recommendations: [
      'Consider upgrading to the latest version for better security',
      'Enable auto-scaling for better resource utilization'
    ],
    estimatedProvisionTime: '2-4 minutes'
  };

  // Add some random warnings for demo
  if (Math.random() > 0.7) {
    validation.warnings.push('CPU allocation might be insufficient for high load');
  }

  res.json(validation);
});

module.exports = router; 