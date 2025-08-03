require('dotenv').config();
const { sequelize, Service, Dependency, DependencyUpdate, VulnerabilityScan } = require('../models');

async function setupDatabase() {
  try {
    console.log('🔄 Setting up database...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established');
    
    // Sync all models (create tables)
    await sequelize.sync({ force: false, alter: true });
    console.log('✅ Database tables created/updated');
    
    // Check if we need to seed data
    const serviceCount = await Service.count();
    if (serviceCount === 0) {
      console.log('🌱 Seeding initial data...');
      await seedInitialData();
      console.log('✅ Initial data seeded');
    } else {
      console.log('📊 Database already contains data, skipping seed');
    }
    
    console.log('🎉 Database setup complete!');
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    process.exit(1);
  }
}

async function seedInitialData() {
  // Create sample services
  const services = await Service.bulkCreate([
    {
      name: 'User Authentication Service',
      type: 'microservice',
      version: '2.1.4',
      status: 'healthy',
      environment: 'production',
      repository: 'https://github.com/company/auth-service',
      maintainer: 'auth-team@company.com',
      description: 'Handles user authentication, authorization, and session management',
      health_endpoint: '/health',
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
      name: 'API Gateway',
      type: 'gateway',
      version: '1.8.2',
      status: 'healthy',
      environment: 'production',
      repository: 'https://github.com/company/api-gateway',
      maintainer: 'platform-team@company.com',
      description: 'Central entry point for all API requests with routing and rate limiting',
      health_endpoint: '/health',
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
      name: 'Database Service',
      type: 'database',
      version: '13.7',
      status: 'warning',
      environment: 'production',
      repository: 'https://github.com/company/db-config',
      maintainer: 'dba-team@company.com',
      description: 'Primary PostgreSQL database cluster with read replicas',
      health_endpoint: '/db-health',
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
  ]);

  console.log(`✅ Created ${services.length} services`);

  // Create sample dependencies
  const dependencies = await Dependency.bulkCreate([
    {
      service_id: services[0].id,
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
      service_id: services[0].id,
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
  ]);

  console.log(`✅ Created ${dependencies.length} dependencies`);

  // Create sample vulnerability scan
  await VulnerabilityScan.create({
    service_id: services[0].id,
    service_name: 'User Authentication Service',
    scan_type: 'dependency',
    status: 'completed',
    started_at: new Date('2024-03-11T08:00:00Z'),
    completed_at: new Date('2024-03-11T08:15:00Z'),
    vulnerabilities_found: 1,
    critical_count: 1,
    high_count: 0,
    medium_count: 0,
    low_count: 0,
    findings: [
      {
        dependency: 'jsonwebtoken',
        version: '8.5.1',
        vulnerabilityId: 'CVE-2022-23529',
        severity: 'critical',
        description: 'JWT signature verification bypass vulnerability'
      }
    ]
  });

  console.log('✅ Created sample vulnerability scan');

  // Create sample dependency update
  await DependencyUpdate.create({
    service_id: services[0].id,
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
    scheduled_for: new Date('2024-03-15T14:00:00Z'),
    approved_by: null,
    impacted_services: [services[0].id],
    migration_notes: 'Update JWT signing algorithm verification logic'
  });

  console.log('✅ Created sample dependency update');
}

if (require.main === module) {
  setupDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Setup failed:', error);
      process.exit(1);
    });
}

module.exports = { setupDatabase, seedInitialData }; 