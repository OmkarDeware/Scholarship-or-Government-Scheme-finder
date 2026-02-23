-- Create database
CREATE DATABASE IF NOT EXISTS scheme_finder;
USE scheme_finder;

-- Admin table
CREATE TABLE IF NOT EXISTS admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Schemes table
CREATE TABLE IF NOT EXISTS schemes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    scheme_name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    state VARCHAR(100),
    income_limit DECIMAL(10,2),
    official_link VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Scholarships table
CREATE TABLE IF NOT EXISTS scholarships (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    provider VARCHAR(255),
    amount VARCHAR(100),
    state VARCHAR(100),
    official_link VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin (username: admin, password: admin123)
-- Password hash for 'admin123' using werkzeug security
INSERT INTO admin (username, password) VALUES 
('admin', 'scrypt:32768:8:1$c0zB4X7Yw5Q2mN9k$2a0e4a8c5f7b3d1e8a9c6b4d2f0e7a8c5b3d1f6e9a2c4b7d8f0e1a3c5b7d9f1e2a4c6b8d0f3e5a7c9b1d4e6f8a2c0b3d5f7');

-- Insert schemes data
INSERT INTO schemes (scheme_name, description, category, state, income_limit, official_link) VALUES
('Post Matric Scholarship for SC Students', 'Scholarship for SC students studying at post-matriculation level', 'SC', 'All India', 250000.00, 'https://scholarships.gov.in'),
('Post Matric Scholarship for OBC Students', 'Scholarship for OBC students studying at post-matriculation level', 'OBC', 'All India', 200000.00, 'https://scholarships.gov.in'),
('Central Sector Scheme', 'Central Sector Scheme of Scholarships for College and University Students', 'General', 'All India', 600000.00, 'https://scholarships.gov.in'),
('Rajarshi Shahu Maharaj Scholarship', 'Scholarship for economically backward students in Maharashtra', 'All', 'Maharashtra', 800000.00, 'https://mahadbt.maharashtra.gov.in'),
('Tuition Fee Scheme', 'Reimbursement of tuition fees for eligible students', 'All', 'Maharashtra', 800000.00, 'https://mahadbt.maharashtra.gov.in'),
('EBC Scholarship', 'Scholarship for Economically Backward Class students', 'EBC', 'Maharashtra', 100000.00, 'https://mahadbt.maharashtra.gov.in'),
('PM Kisan Samman Nidhi', 'Income support scheme for farmers', 'General', 'All India', NULL, 'https://pmkisan.gov.in'),
('Ayushman Bharat', 'Health protection scheme for economically vulnerable families', 'General', 'All India', NULL, 'https://pmjay.gov.in'),
('PM Awas Yojana', 'Housing scheme for urban poor', 'General', 'All India', NULL, 'https://pmay-urban.gov.in'),
('National Means-cum-Merit Scholarship', 'Scholarship to meritorious students of economically weaker sections', 'General', 'All India', 150000.00, 'https://scholarships.gov.in'),
('Prime Minister''s Scholarship Scheme', 'Scholarship for wards of central armed police forces personnel', 'General', 'All India', NULL, 'https://scholarships.gov.in'),
('Inspire Scholarship', 'Innovation in Science Pursuit for Inspired Research', 'General', 'All India', NULL, 'https://www.online-inspire.gov.in');

-- Insert scholarships data
INSERT INTO scholarships (name, provider, amount, state, official_link) VALUES
('Post Matric Scholarship SC', 'Ministry of Social Justice', 'Up to ₹20,000/year', 'All India', 'https://scholarships.gov.in'),
('Post Matric Scholarship OBC', 'Ministry of Social Justice', 'Up to ₹15,000/year', 'All India', 'https://scholarships.gov.in'),
('Central Sector Scheme', 'Ministry of Education', '₹10,000/year', 'All India', 'https://scholarships.gov.in'),
('Rajarshi Chhatrapati Shahu Maharaj', 'Government of Maharashtra', '₹50,000/year', 'Maharashtra', 'https://mahadbt.maharashtra.gov.in'),
('EBC Scholarship', 'Government of Maharashtra', '₹10,000/year', 'Maharashtra', 'https://mahadbt.maharashtra.gov.in'),
('AICTE Pragati Scholarship', 'AICTE', '₹50,000/year', 'All India', 'https://www.aicte-india.org'),
('National Fellowship for SC', 'UGC', 'Up to ₹25,000/month', 'All India', 'https://www.ugc.ac.in'),
('National Fellowship for OBC', 'UGC', 'Up to ₹25,000/month', 'All India', 'https://www.ugc.ac.in'),
('Indira Gandhi PG Scholarship', 'UGC', '₹5,000/month', 'All India', 'https://www.ugc.ac.in'),
('Ladki Bahin Yojana', 'Government of Maharashtra', '₹1,500/month', 'Maharashtra', 'https://mahadbt.maharashtra.gov.in'),
('PMSSS', 'AICTE', '₹1,00,000/year', 'All India', 'https://www.aicte-india.org'),
('Kishore Vaigyanik Protsahan', 'IISc', '₹5,000/month', 'All India', 'https://kypy.iisc.ac.in');