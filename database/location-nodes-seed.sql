-- Seed data for location_node table to enable dropdown functionality
-- This creates a basic location hierarchy for Federal High Court divisions

-- Clear existing data (if any)
TRUNCATE TABLE location_node;

-- Context Nodes (Top-level divisions)
INSERT INTO location_node (id, node_type, node_name, full_path, level_depth, is_active, division_code) VALUES
(1, 'ADMIN_UNIT', 'Abuja Division 01', 'Nigeria > FCT > Abuja Division 01', 1, 1, 'ABJ01'),
(2, 'ADMIN_UNIT', 'Lagos Division 01', 'Nigeria > Lagos > Lagos Division 01', 1, 1, 'LAG01'),
(3, 'ADMIN_UNIT', 'Lagos Division 02', 'Nigeria > Lagos > Lagos Division 02', 1, 1, 'LAG02'),
(4, 'ADMIN_UNIT', 'Kano Division 01', 'Nigeria > Kano > Kano Division 01', 1, 1, 'KAN01'),
(5, 'ADMIN_UNIT', 'Port Harcourt Division 01', 'Nigeria > Rivers > Port Harcourt Division 01', 1, 1, 'PHC01');

-- Premises Nodes (Buildings within divisions)
INSERT INTO location_node (id, node_type, node_name, parent_id, full_path, level_depth, is_active, premises_type) VALUES
-- Abuja Division 01
(10, 'PREMISES', 'Main Court Complex', 1, 'Nigeria > FCT > Abuja Division 01 > Main Court Complex', 2, 1, 'COURT'),
(11, 'PREMISES', 'Administrative Block', 1, 'Nigeria > FCT > Abuja Division 01 > Administrative Block', 2, 1, 'OFFICE'),
(12, 'PREMISES', 'Judges Residence', 1, 'Nigeria > FCT > Abuja Division 01 > Judges Residence', 2, 1, 'RESIDENCE'),

-- Lagos Division 01
(20, 'PREMISES', 'Lagos Court Building A', 2, 'Nigeria > Lagos > Lagos Division 01 > Lagos Court Building A', 2, 1, 'COURT'),
(21, 'PREMISES', 'Lagos Office Annex', 2, 'Nigeria > Lagos > Lagos Division 01 > Lagos Office Annex', 2, 1, 'ANNEX'),

-- Lagos Division 02
(30, 'PREMISES', 'Ikeja Court Complex', 3, 'Nigeria > Lagos > Lagos Division 02 > Ikeja Court Complex', 2, 1, 'COURT'),

-- Kano Division 01
(40, 'PREMISES', 'Kano Central Court', 4, 'Nigeria > Kano > Kano Division 01 > Kano Central Court', 2, 1, 'COURT'),

-- Port Harcourt Division 01
(50, 'PREMISES', 'PHC Main Court', 5, 'Nigeria > Rivers > Port Harcourt Division 01 > PHC Main Court', 2, 1, 'COURT');

-- Room Nodes (Rooms within buildings)
INSERT INTO location_node (id, node_type, node_name, parent_id, full_path, level_depth, is_active) VALUES
-- Main Court Complex (Abuja)
(100, 'ROOM', 'Courtroom 1', 10, 'Nigeria > FCT > Abuja Division 01 > Main Court Complex > Courtroom 1', 3, 1),
(101, 'ROOM', 'Courtroom 2', 10, 'Nigeria > FCT > Abuja Division 01 > Main Court Complex > Courtroom 2', 3, 1),
(102, 'ROOM', 'Registry Office', 10, 'Nigeria > FCT > Abuja Division 01 > Main Court Complex > Registry Office', 3, 1),
(103, 'ROOM', 'IT Server Room', 10, 'Nigeria > FCT > Abuja Division 01 > Main Court Complex > IT Server Room', 3, 1),

-- Administrative Block (Abuja)
(110, 'ROOM', 'Chief Registrar Office', 11, 'Nigeria > FCT > Abuja Division 01 > Administrative Block > Chief Registrar Office', 3, 1),
(111, 'ROOM', 'Admin Office 101', 11, 'Nigeria > FCT > Abuja Division 01 > Administrative Block > Admin Office 101', 3, 1),
(112, 'ROOM', 'Conference Room A', 11, 'Nigeria > FCT > Abuja Division 01 > Administrative Block > Conference Room A', 3, 1),

-- Lagos Court Building A
(200, 'ROOM', 'Courtroom 1', 20, 'Nigeria > Lagos > Lagos Division 01 > Lagos Court Building A > Courtroom 1', 3, 1),
(201, 'ROOM', 'Courtroom 2', 20, 'Nigeria > Lagos > Lagos Division 01 > Lagos Court Building A > Courtroom 2', 3, 1),
(202, 'ROOM', 'Registry', 20, 'Nigeria > Lagos > Lagos Division 01 > Lagos Court Building A > Registry', 3, 1),

-- Ikeja Court Complex
(300, 'ROOM', 'Main Courtroom', 30, 'Nigeria > Lagos > Lagos Division 02 > Ikeja Court Complex > Main Courtroom', 3, 1),
(301, 'ROOM', 'Admin Office', 30, 'Nigeria > Lagos > Lagos Division 02 > Ikeja Court Complex > Admin Office', 3, 1);

-- Update context_branch_id for all nodes
UPDATE location_node SET context_branch_id = 1 WHERE id BETWEEN 1 AND 199;
UPDATE location_node SET context_branch_id = 2 WHERE id BETWEEN 200 AND 299;
UPDATE location_node SET context_branch_id = 3 WHERE id BETWEEN 300 AND 399;
UPDATE location_node SET context_branch_id = 4 WHERE id BETWEEN 400 AND 499;
UPDATE location_node SET context_branch_id = 5 WHERE id BETWEEN 500 AND 599;
