CREATE DATABASE IF NOT EXISTS medifind;

USE medifind;

-- =========================================
-- USERS
-- =========================================

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    password_hash VARCHAR(255) NOT NULL,

    phone VARCHAR(20),

    role ENUM('user', 'provider', 'admin')
        NOT NULL DEFAULT 'user',

    latitude DECIMAL(10, 7),

    longitude DECIMAL(10, 7),

    medical_history TEXT,

    saved_preferences JSON,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- MEDICINES
-- =========================================

CREATE TABLE IF NOT EXISTS medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(150) NOT NULL,

    dosage VARCHAR(100),

    category VARCHAR(100),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_medicine_name (name)
);


-- =========================================
-- PHARMACIES
-- =========================================

CREATE TABLE IF NOT EXISTS pharmacies (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(150) NOT NULL,

    address VARCHAR(255) NOT NULL,

    phone VARCHAR(20) NOT NULL,

    latitude DECIMAL(10, 7) NOT NULL,

    longitude DECIMAL(10, 7) NOT NULL,

    reporting_status ENUM(
        'ACTIVE',
        'INACTIVE',
        'UNVERIFIED'
    ) DEFAULT 'ACTIVE',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- MEDICINE INVENTORY
-- =========================================

CREATE TABLE IF NOT EXISTS medicine_inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,

    pharmacy_id INT NOT NULL,

    medicine_id INT NOT NULL,

    quantity INT NOT NULL DEFAULT 0,

    available BOOLEAN NOT NULL DEFAULT FALSE,

    last_updated TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY unique_pharmacy_medicine (
        pharmacy_id,
        medicine_id
    ),

    FOREIGN KEY (pharmacy_id)
        REFERENCES pharmacies(id)
        ON DELETE CASCADE,

    FOREIGN KEY (medicine_id)
        REFERENCES medicines(id)
        ON DELETE CASCADE
);


-- =========================================
-- HOSPITALS / BLOOD BANKS
-- =========================================

CREATE TABLE IF NOT EXISTS facilities (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(150) NOT NULL,

    facility_type ENUM(
        'HOSPITAL',
        'BLOOD_BANK'
    ) NOT NULL,

    address VARCHAR(255) NOT NULL,

    phone VARCHAR(20) NOT NULL,

    latitude DECIMAL(10, 7) NOT NULL,

    longitude DECIMAL(10, 7) NOT NULL,

    reporting_status ENUM(
        'ACTIVE',
        'INACTIVE',
        'UNVERIFIED'
    ) DEFAULT 'ACTIVE',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- BLOOD GROUPS
-- =========================================

CREATE TABLE IF NOT EXISTS blood_groups (
    id INT AUTO_INCREMENT PRIMARY KEY,

    blood_group VARCHAR(5) NOT NULL UNIQUE
);


-- =========================================
-- BLOOD INVENTORY
-- =========================================

CREATE TABLE IF NOT EXISTS blood_inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,

    facility_id INT NOT NULL,

    blood_group_id INT NOT NULL,

    quantity_units INT NOT NULL DEFAULT 0,

    available BOOLEAN NOT NULL DEFAULT FALSE,

    last_updated TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY unique_facility_blood_group (
        facility_id,
        blood_group_id
    ),

    FOREIGN KEY (facility_id)
        REFERENCES facilities(id)
        ON DELETE CASCADE,

    FOREIGN KEY (blood_group_id)
        REFERENCES blood_groups(id)
        ON DELETE CASCADE
);


-- =========================================
-- BLOOD GROUP MASTER DATA
-- =========================================

INSERT IGNORE INTO blood_groups (blood_group)
VALUES
    ('A+'),
    ('A-'),
    ('B+'),
    ('B-'),
    ('AB+'),
    ('AB-'),
    ('O+'),
    ('O-');
