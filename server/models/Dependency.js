const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Dependency = sequelize.define('Dependency', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  service_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'services',
      key: 'id'
    }
  },
  service_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  dependency_type: {
    type: DataTypes.ENUM('package', 'service', 'infrastructure'),
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  version: {
    type: DataTypes.STRING,
    allowNull: false
  },
  latest_version: {
    type: DataTypes.STRING,
    allowNull: true
  },
  vulnerabilities: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  license: {
    type: DataTypes.STRING,
    allowNull: true
  },
  last_updated: {
    type: DataTypes.DATE,
    allowNull: true
  },
  update_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  criticality: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    defaultValue: 'medium'
  },
  usage: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'dependencies',
  indexes: [
    { fields: ['service_id'] },
    { fields: ['dependency_type'] },
    { fields: ['update_available'] },
    { fields: ['criticality'] }
  ]
});

module.exports = Dependency; 