CREATE DATABASE IF NOT EXISTS maintenance_db;
USE maintenance_db;

CREATE TABLE IF NOT EXISTS maintenance_records (
    maintenance_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id BIGINT NOT NULL,
    vehicle_name VARCHAR(150),
    registration_number VARCHAR(40),
    maintenance_type VARCHAR(80) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    start_date DATE NOT NULL,
    expected_completion_date DATE NOT NULL,
    actual_completion_date DATE NULL,
    maintenance_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    maintenance_status VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
    remarks VARCHAR(1000),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_maintenance_vehicle (vehicle_id),
    INDEX idx_maintenance_status (maintenance_status)
);
