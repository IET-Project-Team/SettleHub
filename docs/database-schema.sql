-- New City Starter (SettleHub) — MySQL 8 Database Schema (Reference DDL for MVP v1.0)
-- Note: Spring Boot JPA (ddl-auto=update) will manage tables automatically during development.
-- This file documents the normalized schema design for P1 & CDAC viva documentation.

CREATE DATABASE IF NOT EXISTS settlehub
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE settlehub;

-- 1. Cities
CREATE TABLE cities (
    city_id INT AUTO_INCREMENT PRIMARY KEY,
    city_name VARCHAR(80) NOT NULL UNIQUE,
    state_name VARCHAR(80) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 2. Users (Auth & Role)
CREATE TABLE users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    session_version BIGINT NOT NULL DEFAULT 0,
    provider_review VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    verification_hash VARCHAR(64) UNIQUE,
    verification_expires DATETIME(6),
    reset_hash VARCHAR(64) UNIQUE,
    reset_expires DATETIME(6),
    admin_code_hash VARCHAR(64),
    admin_code_expires DATETIME(6),
    phone VARCHAR(20),
    role ENUM('USER', 'PROVIDER', 'ADMIN') NOT NULL DEFAULT 'USER',
    status ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. User Profiles (Onboarding & Preferences)
CREATE TABLE user_profiles (
    profile_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    city_id INT NOT NULL,
    user_type ENUM('STUDENT', 'PROFESSIONAL') NOT NULL DEFAULT 'PROFESSIONAL',
    occupation VARCHAR(120),
    preferred_area VARCHAR(120),
    budget_min INT,
    budget_max INT,
    bio VARCHAR(500),
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(city_id)
);

-- 4. PG & Room Listings
CREATE TABLE properties (
    property_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT NOT NULL,
    city_id INT NOT NULL,
    title VARCHAR(160) NOT NULL,
    description TEXT,
    area VARCHAR(120) NOT NULL,
    address VARCHAR(255),
    rent DECIMAL(10, 2) NOT NULL,
    deposit DECIMAL(10, 2),
    sharing_type ENUM('SINGLE', 'DOUBLE', 'TRIPLE') NOT NULL,
    furnished_status ENUM('FURNISHED', 'SEMI_FURNISHED', 'UNFURNISHED') NOT NULL,
    map_url VARCHAR(500),
    image_urls TEXT,
    status ENUM('AVAILABLE', 'OCCUPIED', 'REMOVED') NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_prop_filter (city_id, area, rent, sharing_type, status),
    FOREIGN KEY (owner_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(city_id)
);

-- 5. PG Booking / Visit Requests
CREATE TABLE booking_requests (
    request_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    preferred_visit_date DATE,
    message VARCHAR(500),
    status ENUM('PENDING', 'ACCEPTED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(property_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 6. Roommate Profiles
CREATE TABLE roommate_profiles (
    roommate_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    city_id INT NOT NULL,
    age INT,
    occupation VARCHAR(120),
    monthly_budget INT NOT NULL,
    preferred_area VARCHAR(120) NOT NULL,
    food_pref ENUM('VEG', 'NON_VEG', 'EGGETARIAN', 'ANY') NOT NULL DEFAULT 'ANY',
    smoking_pref ENUM('NO', 'YES', 'OCCASIONAL') NOT NULL DEFAULT 'NO',
    sleep_schedule ENUM('EARLY', 'LATE', 'FLEXIBLE') NOT NULL DEFAULT 'FLEXIBLE',
    gender ENUM('MALE', 'FEMALE', 'OTHER'),
    gender_pref ENUM('MALE', 'FEMALE', 'ANY') NOT NULL DEFAULT 'ANY',
    about VARCHAR(500),
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_roommate_city_area (city_id, preferred_area),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(city_id)
);

-- 7. Roommate Connection Requests
CREATE TABLE connection_requests (
    request_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    message VARCHAR(400),
    status ENUM('PENDING', 'ACCEPTED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_conn_pair (sender_id, receiver_id),
    FOREIGN KEY (sender_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 8. Moving-Out & Second-Hand Marketplace Listings (Bundles + Single Items)
CREATE TABLE marketplace_listings (
    listing_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    seller_id BIGINT NOT NULL,
    city_id INT NOT NULL,
    listing_type ENUM('BUNDLE', 'SINGLE') NOT NULL DEFAULT 'BUNDLE',
    title VARCHAR(180) NOT NULL,
    description TEXT,
    primary_category VARCHAR(80) NOT NULL,
    area VARCHAR(120) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    original_total_value DECIMAL(10, 2),
    available_until DATE,
    open_to_split BOOLEAN NOT NULL DEFAULT FALSE,
    image_urls TEXT,
    status ENUM('AVAILABLE', 'RESERVED', 'SOLD', 'REMOVED') NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_mkt_filter (city_id, listing_type, area, price, status),
    FOREIGN KEY (seller_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(city_id)
);

-- 9. Items Included in a Move-Out Bundle (1-to-Many)
CREATE TABLE bundle_items (
    bundle_item_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    listing_id BIGINT NOT NULL,
    item_name VARCHAR(120) NOT NULL,
    category VARCHAR(80) NOT NULL,
    item_condition ENUM('LIKE_NEW', 'GOOD', 'FAIR') NOT NULL DEFAULT 'GOOD',
    quantity INT NOT NULL DEFAULT 1,
    estimated_value DECIMAL(10, 2),
    FOREIGN KEY (listing_id) REFERENCES marketplace_listings(listing_id) ON DELETE CASCADE
);

-- 10. Marketplace Offers (Whole Bundle or Specific Split Item)
CREATE TABLE marketplace_offers (
    offer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    listing_id BIGINT NOT NULL,
    buyer_id BIGINT NOT NULL,
    requested_item_id BIGINT NULL,
    offer_amount DECIMAL(10, 2) NOT NULL,
    message VARCHAR(400),
    status ENUM('PENDING', 'ACCEPTED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (listing_id) REFERENCES marketplace_listings(listing_id) ON DELETE CASCADE,
    FOREIGN KEY (buyer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (requested_item_id) REFERENCES bundle_items(bundle_item_id) ON DELETE SET NULL
);

-- 11. Simple REST Inquiry Messages
CREATE TABLE messages (
    message_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    property_id BIGINT NULL,
    listing_id BIGINT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_msg_pair (sender_id, receiver_id, created_at),
    FOREIGN KEY (sender_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (property_id) REFERENCES properties(property_id) ON DELETE SET NULL,
    FOREIGN KEY (listing_id) REFERENCES marketplace_listings(listing_id) ON DELETE SET NULL
);

-- 12. New City Starter Checklist Tasks
CREATE TABLE checklist_tasks (
    task_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    city_id INT NOT NULL,
    task_name VARCHAR(200) NOT NULL,
    category VARCHAR(80) NOT NULL,
    status ENUM('PENDING', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    is_custom BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(city_id)
);

-- 13. Moderation Reports (Admin)
CREATE TABLE reports (
    report_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_id BIGINT NOT NULL,
    target_type ENUM('PROPERTY', 'MARKETPLACE') NOT NULL,
    target_id BIGINT NOT NULL,
    reason VARCHAR(500) NOT NULL,
    status ENUM('OPEN', 'RESOLVED', 'DISMISSED') NOT NULL DEFAULT 'OPEN',
    admin_note VARCHAR(400),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reporter_id) REFERENCES users(user_id) ON DELETE CASCADE
);
