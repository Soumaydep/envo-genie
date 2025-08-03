const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DependencyUpdate = sequelize.define('DependencyUpdate', {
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
  dependency_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  from_version: {
    type: DataTypes.STRING,
    allowNull: false
  },
  to_version: {
    type: DataTypes.STRING,
    allowNull: false
  },
  update_type: {
    type: DataTypes.ENUM('major', 'minor', 'patch'),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected', 'completed'),
    defaultValue: 'pending'
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    defaultValue: 'medium'
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  estimated_effort: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    defaultValue: 'medium'
  },
  breaking_changes: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  testing_required: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  rollback_plan: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  scheduled_for: {
    type: DataTypes.DATE,
    allowNull: true
  },
  approved_by: {
    type: DataTypes.STRING,
    allowNull: true
  },
  impacted_services: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  migration_notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'dependency_updates',
  indexes: [
    { fields: ['service_id'] },
    { fields: ['status'] },
    { fields: ['priority'] },
    { fields: ['scheduled_for'] }
  ]
});

module.exports = DependencyUpdate; 