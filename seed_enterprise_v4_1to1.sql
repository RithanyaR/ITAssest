-- ULTIMATE 1:1 ENTERPRISE DATA SEED (v4.0) - REALISTIC NAMES
-- Flow: Departments -> Users -> Softwares -> Licenses -> Assets -> Installations
-- PURPOSE: Enforces 1:1 Asset-to-Employee mapping with REALISTIC USER DATA.

USE [ITAssetSoftwareManagement];
GO

-- 1. CLEAN RE-SEED
DELETE FROM SoftwareRequests;
DELETE FROM SoftwareInstallations;
DELETE FROM SoftwareLicenses;
DELETE FROM AuditLogs;
DELETE FROM Assets;
DELETE FROM Contracts;
DELETE FROM Softwares;
DELETE FROM Users;
DELETE FROM Departments;

-- RESEED IDENTITY COLUMNS TO ENSURE ID MATCHING
DBCC CHECKIDENT ('Departments', RESEED, 0);
DBCC CHECKIDENT ('Users', RESEED, 0);
DBCC CHECKIDENT ('Assets', RESEED, 0);
DBCC CHECKIDENT ('Softwares', RESEED, 0);

-- Ensure IsBaseline column exists
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Softwares') AND name = 'IsBaseline')
BEGIN
    ALTER TABLE Softwares ADD IsBaseline BIT DEFAULT 0;
END
GO

-- 2. DEPARTMENTS
INSERT INTO Departments (DepartmentName) VALUES 
('Infrastructure & Operations'), ('Human Resources'), ('Corporate Finance'), ('Sales & Marketing'), ('Cyber Security'),
('Product Engineering'), ('Customer Success'), ('Legal & Compliance'), ('R&D'), ('Executive Leadership');

-- 3. USERS (Provision 50+ users with realistic names)
-- Create a temp table for names
CREATE TABLE #TempNames (Id INT IDENTITY(1,1), FullName NVARCHAR(100), Role NVARCHAR(50), DeptId INT);

INSERT INTO #TempNames (FullName, Role, DeptId) VALUES
('Grace Hopper', 'Admin', 1), ('Alan Turing', 'HR', 2), ('Ada Lovelace', 'Manager', 3), ('Linus Torvalds', 'Manager', 4), ('Steve Wozniak', 'Manager', 5),
('Margaret Hamilton', 'Employee', 6), ('Guido van Rossum', 'Employee', 7), ('James Gosling', 'Employee', 8), ('Bjarne Stroustrup', 'Employee', 9), ('Tim Berners-Lee', 'Employee', 1),
('Dennis Ritchie', 'Employee', 2), ('Ken Thompson', 'Employee', 3), ('Brian Kernighan', 'Employee', 4), ('Barbara Liskov', 'Employee', 5), ('Donald Knuth', 'Employee', 6),
('John McCarthy', 'Employee', 7), ('John Backus', 'Employee', 8), ('Niklaus Wirth', 'Employee', 9), ('James Clerk Maxwell', 'Employee', 1), ('Michael Faraday', 'Employee', 2),
('Marie Curie', 'Employee', 3), ('Rosalind Franklin', 'Employee', 4), ('Lise Meitner', 'Employee', 5), ('Katherine Johnson', 'Employee', 6), ('Dorothy Vaughan', 'Employee', 7),
('Mary Jackson', 'Employee', 8), ('Hedy Lamarr', 'Employee', 9), ('Radia Perlman', 'Employee', 1), ('Carol Shaw', 'Employee', 2), ('Roberta Williams', 'Employee', 3),
('Sophie Wilson', 'Employee', 4), ('Adele Goldberg', 'Employee', 5), ('Jean E. Sammet', 'Employee', 6), ('Karen Spärck Jones', 'Employee', 7), ('Frances E. Allen', 'Employee', 8),
('Evelyn Berezin', 'Employee', 9), ('Lynn Conway', 'Employee', 1), ('Shafi Goldwasser', 'Employee', 2), ('Silvio Micali', 'Employee', 3), ('Ronald Rivest', 'Employee', 4),
('Adi Shamir', 'Employee', 5), ('Leonard Adleman', 'Employee', 6), ('Whitfield Diffie', 'Employee', 7), ('Martin Hellman', 'Employee', 8), ('Ralph Merkle', 'Employee', 9),
('Claude Shannon', 'Employee', 1), ('Norbert Wiener', 'Employee', 2), ('John von Neumann', 'Employee', 3), ('George Boole', 'Employee', 4), ('Charles Babbage', 'Employee', 5),
('Richard Stallman', 'Employee', 6), ('Bill Gates', 'Employee', 7), ('Paul Allen', 'Employee', 8), ('Satya Nadella', 'Employee', 9), ('Sundar Pichai', 'Employee', 1);

DECLARE @count INT = (SELECT COUNT(*) FROM #TempNames);
DECLARE @i INT = 1;

WHILE @i <= @count
BEGIN
    DECLARE @FullName NVARCHAR(100);
    DECLARE @Role NVARCHAR(50);
    DECLARE @DeptId INT;
    DECLARE @FirstName NVARCHAR(50);
    DECLARE @Email NVARCHAR(100);
    DECLARE @Password NVARCHAR(100);

    SELECT @FullName = FullName, @Role = Role, @DeptId = DeptId FROM #TempNames WHERE Id = @i;

    -- Extract First Name and Last Name
    DECLARE @SpaceIndex INT = CHARINDEX(' ', @FullName);
    SET @FirstName = LOWER(SUBSTRING(@FullName, 1, @SpaceIndex - 1));
    -- Get everything after first space, remove spaces for multi-part last names
    DECLARE @LastNameRaw NVARCHAR(100) = SUBSTRING(@FullName, @SpaceIndex + 1, LEN(@FullName));
    DECLARE @LastName NVARCHAR(100) = LOWER(REPLACE(@LastNameRaw, ' ', ''));
    
    -- Format: firstname.lastname@company.com to ensure uniqueness
    SET @Email = @FirstName + '.' + @LastName + '@company.com';
    
    -- Format: firstname123
    SET @Password = @FirstName + '123';

    INSERT INTO Users (FullName, Email, PasswordHash, Role, DepartmentId, IsActive, CreatedAt)
    VALUES (@FullName, @Email, @Password, @Role, @DeptId, 1, GETDATE());

    SET @i = @i + 1;
END

DROP TABLE #TempNames;

-- Assign reporting lines (Simplified)
UPDATE Users SET ManagerId = (SELECT TOP 1 UserId FROM Users WHERE Role = 'Admin') WHERE Role = 'Manager';
UPDATE Users SET ManagerId = (SELECT TOP 1 UserId FROM Users WHERE Email = 'ada.lovelace@company.com') WHERE Role = 'Employee' AND UserId % 2 = 0;
UPDATE Users SET ManagerId = (SELECT TOP 1 UserId FROM Users WHERE Email = 'steve.wozniak@company.com') WHERE Role = 'Employee' AND UserId % 2 != 0;

-- 4. ENHANCED SOFTWARE MASTER
INSERT INTO [Softwares] ([SoftwareName], [Vendor], [Version], [LicenseType], [LicenseKey], [MinCPU], [MinRAM_GB], [MinStorage_GB], [IsRestricted], [IsProhibited], [UsageThreshold], [IsBaseline])
VALUES 
('Adobe Creative Cloud', 'Adobe Systems', '2024.1', 'Subscription', 'ADBE-2024-X921-KF92', 'Quad Core', 16, 20, 0, 0, 90, 0),
('Microsoft M365 E5', 'Microsoft Corp', 'Subscription', 'User', 'MSFT-M365-E5-ADMIN', 'Dual Core', 8, 10, 0, 0, 95, 0),
('Autodesk AutoCAD', 'Autodesk Inc', '2024', 'Node', 'ACAD-2024-PREMIUM', 'Hex Core', 32, 100, 0, 0, 70, 0),
('IntelliJ IDEA Ultimate', 'JetBrains', '2023.3', 'Subscription', 'JB-IDEA-ULT-2024', 'Dual Core', 16, 5, 0, 0, 85, 0),
('Docker Desktop Business', 'Docker Inc', '4.27', 'Node', 'DOCKER-ENT-KEY', 'Dual Core', 8, 10, 0, 0, 70, 0),
('Bitdefender Security', 'Bitdefender', '7.9', 'Device', 'BD-SEC-2024-MAX', 'Dual Core', 4, 2, 0, 0, 100, 1), -- BASELINE SECURITY
('Windows 11 Pro', 'Microsoft Corp', '23H2', 'Device', 'WIN11-PRO-RETAIL', 'Dual Core', 4, 64, 0, 0, 100, 1), -- BASELINE OS
('Google Chrome', 'Google LLC', '121.0', 'Freeware', 'NONE', 'Any', 4, 1, 0, 0, 100, 1), -- BASELINE BROWSER
('VS Code', 'Microsoft Corp', '1.86', 'Open Source', 'NONE', 'Any', 4, 5, 0, 0, 100, 1), -- BASELINE IDE
('Slack Desktop', 'Slack Technologies', 'Latest', 'Freeware', 'NONE', 'Any', 4, 1, 0, 0, 98, 1), -- BASELINE CHAT
('Zoom Client', 'Zoom Video', '5.17', 'Freeware', 'NONE', 'Any', 4, 1, 0, 0, 95, 1), -- BASELINE CONFERENCING
('Steam Setup', 'Valve', 'Latest', 'Freeware', 'NONE', 'Any', 2, 1, 0, 1, 0, 0), -- PROHIBITED
('BitTorrent Client', 'Rainberry', 'Latest', 'Freeware', 'NONE', 'Any', 1, 1, 0, 1, 0, 0); -- PROHIBITED

INSERT INTO [SoftwareLicenses] ([SoftwareId], [TotalLicenses], [UsedLicenses], [PurchaseDate], [ExpiryDate], [LicenseType], [LicenseKey], [PurchaseCost], [InvoiceNumber], [VendorContact], [Status])
SELECT SoftwareId, 100, 0, GETDATE(), DATEADD(YEAR, 1, GETDATE()), LicenseType, 'LIC-KEY-' + CAST(SoftwareId AS VARCHAR), 5000.00, 'INV-' + CAST(SoftwareId AS VARCHAR), 'vendor@support.com', 'Active'
FROM Softwares
WHERE LicenseType NOT IN ('Freeware', 'Open Source') AND SoftwareName <> 'Windows 11 Pro';

-- Add OEM Volume License for Windows 11 Pro
DECLARE @Win11SoftwareId INT = (SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Windows 11 Pro');
INSERT INTO [SoftwareLicenses] ([SoftwareId], [TotalLicenses], [UsedLicenses], [PurchaseDate], [ExpiryDate], [LicenseType], [LicenseKey], [PurchaseCost], [InvoiceNumber], [VendorContact], [Status])
VALUES (@Win11SoftwareId, 500, 0, GETDATE(), DATEADD(YEAR, 5, GETDATE()), 'Device', 'WIN11-OEM-VOL-XP92', 0.00, 'OEM-GLOBAL', 'microsoft@oem.com', 'Active');

-- 6. ASSETS (STRICT 1:1 REALISTIC ASSIGNMENT)
DECLARE @j INT = 1;

-- Get the first UserID (System Admin)
DECLARE @FirstUserId INT = (SELECT MIN(UserId) FROM Users); -- Usually 1

-- We have ~55 users. 
-- 1. Assign LAPTOPS to Employees (Users 2 to 40)
-- 2. Assign WORKSTATIONS to Engineers (Users 41 to 45)
-- 3. SERVERS are Unassigned or IT Admin only (User 1)

WHILE @j <= 55
BEGIN
    DECLARE @AssetType VARCHAR(50);
    DECLARE @ModelNumber VARCHAR(50);
    DECLARE @AssignedUserId INT;
    DECLARE @Status VARCHAR(50);

    -- Define Asset Type & Assignment Logic
    IF @j <= 40 
    BEGIN
        -- Standard Employees get Laptops
        SET @AssetType = 'Laptop';
        SET @ModelNumber = CASE WHEN @j % 2 = 0 THEN 'Dell XPS 15' ELSE 'HP EliteBook' END;
        SET @AssignedUserId = @FirstUserId + @j; -- Users 2, 3, 4...
        SET @Status = 'Deployed';
    END
    ELSE IF @j <= 45 
    BEGIN
        -- Engineers get Workstations
        SET @AssetType = 'Workstation';
        SET @ModelNumber = 'ThinkStation P620';
        SET @AssignedUserId = @FirstUserId + @j; 
        SET @Status = 'Deployed';
    END
    ELSE
    BEGIN
        -- Spare Laptops & Servers (Servers assigned to IT Admin for Technical Ownership)
        SET @AssetType = CASE WHEN @j % 2 = 0 THEN 'Server' ELSE 'Laptop' END;
        SET @ModelNumber = CASE WHEN @AssetType = 'Server' THEN 'PowerEdge R750' ELSE 'MacBook Pro 16' END;
        
        -- Real Company Logic: Servers are mapped to IT Admin (Grace Hopper) for Technical Ownership
        SET @AssignedUserId = CASE WHEN @AssetType = 'Server' THEN @FirstUserId ELSE NULL END; 
        SET @Status = CASE WHEN @AssetType = 'Server' THEN 'Deployed' ELSE 'Available' END;
    END

    INSERT INTO [Assets] (
        [AssetTag], [AssetType], [SerialNumber], [MACAddress], [CPU], [RAM_GB], [Storage_GB], 
        [Manufacturer], [ModelNumber], [PurchaseDate], [WarrantyExpiry], [PurchasePrice], 
        [Specifications], [Location], [CostCenter], [PO_Number], [GL_Code],
        [DepartmentId], [AssignedToUserId], [Status], [CreatedAt]
    )
    VALUES (
        'TAG-' + CASE 
            WHEN @AssetType = 'Laptop' THEN 'LT-' 
            WHEN @AssetType = 'Workstation' THEN 'WS-' 
            ELSE 'SRV-' 
        END + CAST(1000 + @j AS VARCHAR),
        @AssetType,
        'SN-' + CAST(NEWID() AS VARCHAR(36)),
        '00:AA:BB:CC:DD:' + CAST(10 + @j AS VARCHAR(2)),
        CASE WHEN @AssetType = 'Laptop' THEN 'Intel i7-1365U' WHEN @AssetType = 'Workstation' THEN 'AMD Threadripper' ELSE 'Intel Xeon Gold' END,
        CASE WHEN @AssetType = 'Laptop' THEN 16 WHEN @AssetType = 'Workstation' THEN 64 ELSE 128 END,
        CASE WHEN @AssetType = 'Laptop' THEN 512 WHEN @AssetType = 'Workstation' THEN 1024 ELSE 4096 END,
        CASE WHEN @ModelNumber LIKE 'Dell%' THEN 'Dell' WHEN @ModelNumber LIKE 'HP%' THEN 'HP' ELSE 'Lenovo' END,
        @ModelNumber,
        DATEADD(MONTH, -@j, GETDATE()),
        DATEADD(YEAR, 3, GETDATE()),
        CASE WHEN @AssetType = 'Laptop' THEN 1200 WHEN @AssetType = 'Workstation' THEN 3500 ELSE 8000 END,
        'Enterprise Standard Build v4.0',
        CASE WHEN @j % 2 = 0 THEN 'New York' ELSE 'San Francisco' END,
        'CC-' + CAST(100 + (@j % 5) AS VARCHAR),
        'PO-' + CAST(9000 + @j AS VARCHAR),
        'GL-500',
        (@j % 10) + 1,
        @AssignedUserId,
        @Status,
        GETDATE()
    );
    SET @j = @j + 1;
END

-- 7. INSTALLATIONS (STANDARD PRE-INSTALLED SOFTWARE)
DECLARE @Win11Id INT = (SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Windows 11 Pro');
DECLARE @Win11LicId INT = (SELECT LicenseId FROM SoftwareLicenses WHERE SoftwareId = @Win11Id);
DECLARE @ChromeId INT = (SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Google Chrome');
DECLARE @BitId INT = (SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Bitdefender Security');
DECLARE @BitLicId INT = (SELECT LicenseId FROM SoftwareLicenses WHERE SoftwareId = @BitId);

-- Install Windows 11 (Linked to OEM License)
INSERT INTO [SoftwareInstallations] ([SoftwareId], [AssetId], [LicenseId], [InstalledBy], [InstalledDate], [Status])
SELECT @Win11Id, AssetId, @Win11LicId, @FirstUserId, GETDATE(), 'Active'
FROM Assets WHERE Status = 'Deployed';

-- Update used count for Win11
UPDATE SoftwareLicenses SET UsedLicenses = (SELECT COUNT(*) FROM SoftwareInstallations WHERE SoftwareId = @Win11Id AND Status = 'Active')
WHERE LicenseId = @Win11LicId;

-- Install Google Chrome (Freeware - No License ID needed as backend now handles it)
INSERT INTO [SoftwareInstallations] ([SoftwareId], [AssetId], [LicenseId], [InstalledBy], [InstalledDate], [Status])
SELECT @ChromeId, AssetId, NULL, @FirstUserId, GETDATE(), 'Active'
FROM Assets WHERE Status = 'Deployed';

-- Install Bitdefender (Security - Linked to Batch)
INSERT INTO [SoftwareInstallations] ([SoftwareId], [AssetId], [LicenseId], [InstalledBy], [InstalledDate], [Status])
SELECT @BitId, AssetId, @BitLicId, @FirstUserId, GETDATE(), 'Active'
FROM Assets WHERE Status = 'Deployed';

-- Update used count for Bitdefender
UPDATE SoftwareLicenses SET UsedLicenses = (SELECT COUNT(*) FROM SoftwareInstallations WHERE SoftwareId = @BitId AND Status = 'Active')
WHERE LicenseId = @BitLicId;

PRINT 'REALISTIC USER & SOFTWARE SEEDING COMPLETED';
GO
