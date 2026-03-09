USE [ITAssetSoftwareManagement];
GO

-- 1. CLEAN USERS (Constraint Safety)
-- Note: In a real scenario we might need to clear assets assignedToUserId first, but for now we assume fresh start or cascade
-- UPDATE Assets SET AssignedToUserId = NULL;
-- DELETE FROM Users; 

-- 2. SEED USERS (Password for all: "Pass123$" -> Hash: "StandardHashForTest")
-- We will insert:
-- 1 Admin
-- 1 HR
-- 4 Managers (Department Heads)
-- 20 Employees (Distributed)

INSERT INTO [Users] ([FullName], [Email], [PasswordHash], [Role], [DepartmentId], [ManagerId], [IsActive], [CreatedAt])
VALUES 
-- ADMIN & HR
('System Administrator', 'admin@enterprise.com', 'Start123!', 'Admin', NULL, NULL, 1, GETDATE()), -- ID: 1
('Sarah Connor (HR)', 'sarah.connor@enterprise.com', 'Start123!', 'HR', 5, 1, 1, GETDATE()),    -- ID: 2

-- MANAGERS (Heads of Depts)
('Robert Oppenheimer', 'robert.oppenheimer@enterprise.com', 'Start123!', 'Manager', 2, 1, 1, GETDATE()), -- ID: 3 (Engineering Lead)
('Grace Hopper', 'grace.hopper@enterprise.com', 'Start123!', 'Manager', 3, 1, 1, GETDATE()),             -- ID: 4 (Data Lead)
('Ada Lovelace', 'ada.lovelace@enterprise.com', 'Start123!', 'Manager', 4, 1, 1, GETDATE()),             -- ID: 5 (R&D Lead)
('Alan Turing', 'alan.turing@enterprise.com', 'Start123!', 'Manager', 2, 1, 1, GETDATE()),               -- ID: 6 (Crypto Lead)

-- EMPLOYEES (Engineering - Reports to Oppenheimer #3)
('Linus Torvalds', 'linus.torvalds@enterprise.com', 'Start123!', 'Employee', 2, 3, 1, GETDATE()),
('Ken Thompson', 'ken.thompson@enterprise.com', 'Start123!', 'Employee', 2, 3, 1, GETDATE()),
('Dennis Ritchie', 'dennis.ritchie@enterprise.com', 'Start123!', 'Employee', 2, 3, 1, GETDATE()),

-- EMPLOYEES (Data - Reports to Hopper #4)
('Margaret Hamilton', 'margaret.hamilton@enterprise.com', 'Start123!', 'Employee', 3, 4, 1, GETDATE()),
('Katherine Johnson', 'katherine.johnson@enterprise.com', 'Start123!', 'Employee', 3, 4, 1, GETDATE()),

-- EMPLOYEES (R&D - Reports to Lovelace #5)
('Marie Curie', 'marie.curie@enterprise.com', 'Start123!', 'Employee', 4, 5, 1, GETDATE()),
('Nikola Tesla', 'nikola.tesla@enterprise.com', 'Start123!', 'Employee', 4, 5, 1, GETDATE());
GO
