const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Service = sequelize.define('Service', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  type: {
    type: DataTypes.ENUM('microservice', 'database', 'cache', 'gateway', 'api'),
    allowNull: false
  },
  version: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('healthy', 'warning', 'critical', 'unknown'),
    defaultValue: 'unknown'
  },
  environment: {
    type: DataTypes.ENUM('production', 'staging', 'development', 'testing'),
    allowNull: false
  },
  repository: {
    type: DataTypes.STRING,
    allowNull: true
  },
  maintainer: {
    type: DataTypes.STRING,
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  health_endpoint: {
    type: DataTypes.STRING,
    allowNull: true
  },
  dependencies: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  dependents: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  technologies: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  last_deployed: {
    type: DataTypes.DATE,
    allowNull: true
  },
  metrics: {
    type: DataTypes.JSON,
    defaultValue: {
      uptime: 0,
      responseTime: 0,
      errorRate: 0,
      requestsPerMinute: 0
    }
  }
}, {
  tableName: 'services',
  indexes: [
    { fields: ['status'] },
    { fields: ['environment'] },
    { fields: ['type'] }
  ]
});

module.exports = Service; 