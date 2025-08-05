const { sequelize } = require('../config/database');

// Import all models
const Service = require('./Service');
const Dependency = require('./Dependency');
const DependencyUpdate = require('./DependencyUpdate');
const VulnerabilityScan = require('./VulnerabilityScan');

// Define associations
Service.hasMany(Dependency, { foreignKey: 'service_id', as: 'serviceDependencies' });
Dependency.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

Service.hasMany(DependencyUpdate, { foreignKey: 'service_id', as: 'updates' });
DependencyUpdate.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

Service.hasMany(VulnerabilityScan, { foreignKey: 'service_id', as: 'scans' });
VulnerabilityScan.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

module.exports = {
  sequelize,
  Service,
  Dependency,
  DependencyUpdate,
  VulnerabilityScan
}; 