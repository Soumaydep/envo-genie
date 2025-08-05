const { Sequelize } = require('sequelize');
require('dotenv').config();

// Only create Sequelize instance if database config is provided
let sequelize = null;

if (process.env.DB_NAME && process.env.DB_USER && process.env.DB_PASS) {
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      dialect: 'mysql',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    dialectOptions: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci'
    },
    define: {
      timestamps: true,
      underscored: true,
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci'
    }
  }
);
} else {
  console.log('⚠️ No database configuration found, running in development mode');
}

// Test the connection
async function testConnection() {
  if (!sequelize) {
    throw new Error('No database configuration available');
  }
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');
  } catch (error) {
    console.error('❌ Unable to connect to database:', error.message);
    throw error;
  }
}

module.exports = { sequelize, testConnection }; 