-- Database Setup Script for MySQL Workbench
-- Copy and paste these commands in MySQL Workbench

-- 1. Create the database
CREATE DATABASE IF NOT EXISTS envo_genie;

-- 2. Create a user for the application
CREATE USER IF NOT EXISTS 'envo_user'@'localhost' IDENTIFIED BY 'envo_password';

-- 3. Grant all privileges on the database to the user
GRANT ALL PRIVILEGES ON envo_genie.* TO 'envo_user'@'localhost';

-- 4. Refresh privileges
FLUSH PRIVILEGES;

-- 5. Use the database
USE envo_genie;

-- 6. Show that the database was created successfully
SHOW DATABASES;

-- 7. Show current user has access
SELECT USER(), DATABASE(); 