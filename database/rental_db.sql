CREATE DATABASE IF NOT EXISTS rental_db;
USE rental_db;

CREATE TABLE IF NOT EXISTS vehicle_locks (
    vehicle_id BIGINT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS bookings (
    booking_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(40) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    customer_name VARCHAR(120) NOT NULL,
    customer_email VARCHAR(150) NOT NULL,
    vehicle_id BIGINT NOT NULL,
    vehicle_name VARCHAR(150) NOT NULL,
    vehicle_brand VARCHAR(80),
    vehicle_model VARCHAR(80),
    vehicle_registration_number VARCHAR(40),
    pickup_date_time DATETIME NOT NULL,
    return_date_time DATETIME NOT NULL,
    pickup_location VARCHAR(255) NOT NULL,
    dropoff_location VARCHAR(255) NOT NULL,
    rental_days INT NOT NULL,
    daily_price DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    additional_charges DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    booking_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    actual_pickup_time DATETIME NULL,
    actual_return_time DATETIME NULL,
    pickup_condition VARCHAR(500),
    return_condition VARCHAR(500),
    admin_remarks VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_bookings_customer (customer_id),
    INDEX idx_bookings_vehicle (vehicle_id),
    INDEX idx_bookings_status (booking_status)
);
