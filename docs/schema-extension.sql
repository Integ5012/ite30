-- NestVet additional tables for core objectives.
-- Run this in your MySQL database after creating the base tables.

CREATE TABLE IF NOT EXISTS home_visit (
  visitid INT PRIMARY KEY,
  userid INT NOT NULL,
  petid INT NOT NULL,
  preferredDateTime DATETIME NOT NULL,
  notes TEXT NULL,
  address VARCHAR(255) NOT NULL,
  status ENUM('pending', 'accepted', 'declined', 'completed', 'cancelled') DEFAULT 'pending',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pet_health_record (
  recordid INT PRIMARY KEY,
  petid INT NOT NULL,
  recordType VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  visitDate DATE NOT NULL,
  createdBy INT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
