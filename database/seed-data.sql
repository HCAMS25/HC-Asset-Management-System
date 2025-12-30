-- Seed Data for FAMS Development
-- Initial data for testing and development

USE fams_db;

-- Insert system user (admin)
INSERT INTO users (full_name, email, password_hash, role, is_active) VALUES
('System Administrator', 'admin@fams.gov', '$2b$10$rZ1qKzxJ8H6FqE3GvK9j7eqS5xP8YzWmNvL2jRtKfH9gD4cB6aE8m', 'Super Admin', 1);
-- Password: Admin@123

-- Insert test users with bcrypt hashed passwords
-- All passwords follow the pattern: RoleName@123
INSERT INTO users (full_name, email, password_hash, role, is_active) VALUES
('Asset Officer', 'officer@fams.gov', '$2b$10$oZ2pLyxK9I7GqF4HwL0k8fpT6yQ9ZaXnOwM3kStLgI0hE5dC7bF9n', 'Asset Officer', 1),
-- Password: Officer@123

('Finance Officer', 'finance@fams.gov', '$2b$10$fZ3qMzxL0J8HrG5IxM1l9gpU7zR0AbYoNxN4lTuMhJ1iF6eD8cG0o', 'Finance Officer', 1),
-- Password: Finance@123

('Department Head', 'dept.head@fams.gov', '$2b$10$dZ4rNzxM1K9IsH6JyN2m0hqV8zS1BcZpOyO5mUvNiK2jG7fE9dH1p', 'Department Head', 1),
-- Password: DeptHead@123

('Verification Officer', 'verify@fams.gov', '$2b$10$vZ5sOzxN2L0JtI7KzO3n1irW9zT2CdAqPzP6nVwOjL3kH8gF0eI2q', 'Verification Officer', 1);
-- Password: Verify@123

-- Insert departments
INSERT INTO departments (department_name, department_code, parent_department_id, is_active) VALUES
('Ministry of Finance', 'MOF', NULL, 1),
('Ministry of Health', 'MOH', NULL, 1),
('Ministry of Education', 'MOE', NULL, 1),
('Finance Division', 'MOF-FIN', 1, 1),
('Procurement Division', 'MOF-PROC', 1, 1);

-- Insert locations
INSERT INTO locations (location_name, location_type, parent_location_id, address, is_active) VALUES
('Abuja Office', 'Building', NULL, 'Central Business District, Abuja', 1),
('Lagos Office', 'Building', NULL, 'Victoria Island, Lagos', 1),
('Floor 1', 'Floor', 1, NULL, 1),
('Floor 2', 'Floor', 1, NULL, 1),
('Room 101', 'Room', 3, NULL, 1),
('Room 102', 'Room', 3, NULL, 1),
('Room 201', 'Room', 4, NULL, 1);

-- Insert custodians
INSERT INTO custodians (full_name, staff_id, department_id, phone, email, is_active) VALUES
('John Doe', 'EMP001', 1, '+234-800-000-0001', 'john.doe@fams.gov', 1),
('Jane Smith', 'EMP002', 1, '+234-800-000-0002', 'jane.smith@fams.gov', 1),
('Michael Brown', 'EMP003', 2, '+234-800-000-0003', 'michael.brown@fams.gov', 1);

-- Insert asset categories
INSERT INTO asset_categories (category_name, category_code, useful_life_years, depreciation_method, residual_value_percent, is_active) VALUES
('Land', 'LAND', 0, 'None', 0, 1),
('Buildings', 'BLDG', 50, 'Straight Line', 10, 1),
('Vehicles', 'VEH', 10, 'Straight Line', 15, 1),
('Furniture & Fixtures', 'FURN', 10, 'Straight Line', 10, 1),
('Computer Equipment', 'COMP', 5, 'Straight Line', 0, 1),
('Office Equipment', 'OFF', 7, 'Straight Line', 5, 1);

-- Insert valuers
INSERT INTO valuers (valuer_name, firm_name, registration_number, phone, email, specialization, is_active) VALUES
('ABC Valuers Ltd', 'ABC Valuers', 'VAL-001', '+234-800-111-0001', 'info@abcvaluers.com', 'Real Estate', 1),
('Professional Appraisers', 'Professional Appraisers', 'VAL-002', '+234-800-111-0002', 'contact@proappraisers.com', 'Plant & Machinery', 1);

-- Insert lookup values
INSERT INTO lookup_values (lookup_type, lookup_value, display_order, is_active) VALUES
('asset_condition', 'Excellent', 1, 1),
('asset_condition', 'Good', 2, 1),
('asset_condition', 'Fair', 3, 1),
('asset_condition', 'Poor', 4, 1),
('asset_condition', 'Unserviceable', 5, 1),
('disposal_type', 'Sale', 1, 1),
('disposal_type', 'Scrap', 2, 1),
('disposal_type', 'Donation', 3, 1),
('disposal_type', 'Theft', 4, 1),
('disposal_type', 'Loss', 5, 1),
('transfer_type', 'Location', 1, 1),
('transfer_type', 'Custodian', 2, 1),
('transfer_type', 'Both', 3, 1),
('transfer_type', 'Inter-MDA', 4, 1);

-- Insert sample assets
INSERT INTO assets (
  asset_name, asset_id, category_id, acquisition_cost, acquisition_date,
  useful_life_years, residual_value, location_id, custodian_id,
  condition_status, asset_status
) VALUES
('Office Building - HQ', 'BLDG-001', 2, 150000000, '2020-01-15', 50, 15000000, 1, 1, 'Excellent', 'Active'),
('Toyota Hilux 2022', 'VEH-001', 3, 18000000, '2022-03-20', 10, 2700000, 1, 2, 'Good', 'Active'),
('HP Laptop Dell 5520', 'COMP-001', 5, 850000, '2023-06-10', 5, 0, 5, 1, 'Excellent', 'Active'),
('Office Desk', 'FURN-001', 4, 125000, '2021-08-05', 10, 12500, 5, 1, 'Good', 'Active');

-- Insert depreciation records
INSERT INTO depreciation_records (asset_id, depreciation_year, depreciation_month, opening_balance, depreciation_amount, closing_balance, accumulated_depreciation)
SELECT 
  id,
  2024,
  1,
  acquisition_cost,
  ROUND((acquisition_cost - residual_value) / (useful_life_years * 12), 2),
  acquisition_cost - ROUND((acquisition_cost - residual_value) / (useful_life_years * 12), 2),
  ROUND((acquisition_cost - residual_value) / (useful_life_years * 12), 2)
FROM assets
WHERE useful_life_years > 0;

COMMIT;
