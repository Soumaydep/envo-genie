-- =====================================================
-- MySQL Workbench Setup Script for React Environment Management App
-- =====================================================
-- Copy and paste this entire script into MySQL Workbench and execute

-- 1. Create the database
CREATE DATABASE IF NOT EXISTS envo_genie;

-- 2. Create application user
CREATE USER IF NOT EXISTS 'envo_user'@'localhost' IDENTIFIED BY 'envo_password';

-- 3. Grant privileges
GRANT ALL PRIVILEGES ON envo_genie.* TO 'envo_user'@'localhost';
FLUSH PRIVILEGES;

-- 4. Use the database
USE envo_genie;

-- 5. Show current database
SELECT DATABASE() as current_database;

-- =====================================================
-- The tables below will be created automatically by your React app
-- This is just to show you what structure will be created
-- =====================================================

-- SERVICES TABLE (will be auto-created)
-- Stores all microservices, databases, APIs in your environment
/*
CREATE TABLE services (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    type ENUM('microservice', 'database', 'cache', 'gateway', 'api') NOT NULL,
    version VARCHAR(255) NOT NULL,
    status ENUM('healthy', 'warning', 'critical', 'unknown') DEFAULT 'unknown',
    environment ENUM('production', 'staging', 'development', 'testing') NOT NULL,
    repository VARCHAR(255),
    maintainer VARCHAR(255),
    description TEXT,
    health_endpoint VARCHAR(255),
    dependencies JSON,
    dependents JSON,
    technologies JSON,
    last_deployed DATETIME,
    metrics JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
*/

-- DEPENDENCIES TABLE (will be auto-created)
-- Stores all packages/libraries used by each service
/*
CREATE TABLE dependencies (
    id VARCHAR(36) PRIMARY KEY,
    service_id VARCHAR(36) NOT NULL,
    service_name VARCHAR(255) NOT NULL,
    dependency_type ENUM('package', 'service', 'infrastructure') NOT NULL,
    name VARCHAR(255) NOT NULL,
    version VARCHAR(255) NOT NULL,
    latest_version VARCHAR(255),
    vulnerabilities JSON,
    license VARCHAR(255),
    last_updated DATETIME,
    update_available BOOLEAN DEFAULT FALSE,
    criticality ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    usage TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id)
);
*/

-- VULNERABILITY_SCANS TABLE (will be auto-created)
-- Stores security scan results for each service
/*
CREATE TABLE vulnerability_scans (
    id VARCHAR(36) PRIMARY KEY,
    service_id VARCHAR(36) NOT NULL,
    scan_type VARCHAR(255) NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    status ENUM('pending', 'running', 'completed', 'failed') DEFAULT 'pending',
    results JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id)
);
*/

-- DEPENDENCY_UPDATES TABLE (will be auto-created)
-- Stores update requests and their approval status
/*
CREATE TABLE dependency_updates (
    id VARCHAR(36) PRIMARY KEY,
    service_id VARCHAR(36) NOT NULL,
    dependency_name VARCHAR(255) NOT NULL,
    current_version VARCHAR(255) NOT NULL,
    target_version VARCHAR(255) NOT NULL,
    update_type ENUM('major', 'minor', 'patch') NOT NULL,
    priority ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    status ENUM('pending', 'approved', 'rejected', 'completed') DEFAULT 'pending',
    requested_by VARCHAR(255),
    approved_by VARCHAR(255),
    impact_analysis JSON,
    testing_notes TEXT,
    rollback_plan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id)
);
*/

-- =====================================================
-- Verification queries - Run these to check setup
-- =====================================================

-- Check if database was created successfully
SHOW DATABASES LIKE 'envo_genie';

-- Check user privileges
SHOW GRANTS FOR 'envo_user'@'localhost';

-- Show current user and database
SELECT USER() as current_user, DATABASE() as current_database;

-- Display success message
SELECT 'MySQL Workbench setup complete! Your React app can now connect to this database.' as status; 