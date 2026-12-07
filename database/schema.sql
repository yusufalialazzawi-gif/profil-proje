-- Production PostgreSQL Relational Schema Script for Sayif Portfolio Platform

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  avatar VARCHAR(255),
  role VARCHAR(50) DEFAULT 'CLIENT',
  is_verified BOOLEAN DEFAULT TRUE,
  language VARCHAR(10) DEFAULT 'en',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id VARCHAR(36) PRIMARY KEY,
  token VARCHAR(500) UNIQUE NOT NULL,
  user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(36) PRIMARY KEY,
  title_en VARCHAR(255) NOT NULL,
  title_tr VARCHAR(255) NOT NULL,
  description_en TEXT NOT NULL,
  description_tr TEXT NOT NULL,
  category VARCHAR(50) DEFAULT 'Full-Stack',
  featured_image VARCHAR(255) NOT NULL,
  additional_images TEXT DEFAULT '[]',
  video_url VARCHAR(255),
  live_url VARCHAR(255),
  github_url VARCHAR(255),
  technologies TEXT DEFAULT '[]',
  features TEXT DEFAULT '[]',
  is_featured BOOLEAN DEFAULT FALSE,
  display_order INT DEFAULT 0,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS videos (
  id VARCHAR(36) PRIMARY KEY,
  title_en VARCHAR(255) NOT NULL,
  title_tr VARCHAR(255) NOT NULL,
  description_en TEXT NOT NULL,
  description_tr TEXT NOT NULL,
  classification VARCHAR(20) DEFAULT 'short',
  video_url VARCHAR(255) NOT NULL,
  thumbnail_url VARCHAR(255),
  external_url VARCHAR(255),
  display_order INT DEFAULT 0,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS services (
  id VARCHAR(36) PRIMARY KEY,
  title_en VARCHAR(255) NOT NULL,
  title_tr VARCHAR(255) NOT NULL,
  description_en TEXT NOT NULL,
  description_tr TEXT NOT NULL,
  icon VARCHAR(50),
  image VARCHAR(255),
  display_order INT DEFAULT 0,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS service_statuses (
  id VARCHAR(36) PRIMARY KEY,
  name_en VARCHAR(100) NOT NULL,
  name_tr VARCHAR(100) NOT NULL,
  color VARCHAR(20) DEFAULT '#3b82f6',
  display_order INT DEFAULT 0,
  is_default BOOLEAN DEFAULT FALSE,
  is_final BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS service_requests (
  id VARCHAR(36) PRIMARY KEY,
  client_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
  client_name VARCHAR(255) NOT NULL,
  client_email VARCHAR(255) NOT NULL,
  service_id VARCHAR(36) REFERENCES services(id) ON DELETE SET NULL,
  project_details TEXT NOT NULL,
  budget VARCHAR(100),
  desired_deadline VARCHAR(100),
  attachment_url VARCHAR(255),
  status_id VARCHAR(36) REFERENCES service_statuses(id) ON DELETE SET NULL,
  status_history TEXT DEFAULT '[]',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS appointments (
  id VARCHAR(36) PRIMARY KEY,
  client_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
  client_name VARCHAR(255) NOT NULL,
  client_email VARCHAR(255) NOT NULL,
  type VARCHAR(100) DEFAULT 'Consultation',
  appointment_date VARCHAR(20) NOT NULL,
  appointment_time VARCHAR(20) NOT NULL,
  duration_minutes INT DEFAULT 30,
  notes TEXT,
  status VARCHAR(20) DEFAULT 'pending',
  admin_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_settings (
  id VARCHAR(36) PRIMARY KEY,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
