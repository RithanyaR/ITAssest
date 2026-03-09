-- COMPREHENSIVE ENTERPRISE DATA SEED (v2.0)
-- Flow: Softwares -> Licenses -> Contracts -> Assets -> Installations

USE [ITAssetSoftwareManagement];
GO

-- CLEANUP
DELETE FROM SoftwareInstallations;
DELETE FROM SoftwareLicenses;
DELETE FROM Assets;
DELETE FROM Contracts;
DELETE FROM Softwares;

-- 1. SEED SOFTWARE MASTER DATA (10+ Records)
INSERT INTO [Softwares] ([SoftwareName], [Version], [Vendor], [MinCPU], [MinRAM_GB], [MinStorage_GB], [IsProhibited], [UsageThreshold], [LicenseType])
VALUES 
('Adobe Creative Cloud', '2024.1', 'Adobe Systems', 'Quad Core', 16, 20, 0, 90, 'User'),
('Microsoft M365 E5', 'Subscription', 'Microsoft Corp', 'Dual Core', 8, 10, 0, 95, 'User'),
('Visual Studio Enterprise', '2022', 'Microsoft Corp', 'Quad Core', 32, 50, 0, 80, 'Node'),
('Autodesk AutoCAD', '2024', 'Autodesk Inc', 'Hex Core', 32, 100, 0, 70, 'Node'),
('IntelliJ IDEA Ultimate', '2023.3', 'JetBrains', 'Dual Core', 16, 5, 0, 85, 'User'),
('Slack Enterprise Grid', 'Latest', 'Slack Technologies', 'Any', 4, 1, 0, 98, 'User'),
('Zoom Desktop Pro', '5.17', 'Zoom Video', 'Any', 4, 1, 0, 95, 'User'),
('Docker Desktop', '4.27', 'Docker Inc', 'Dual Core', 8, 10, 0, 70, 'Node'),
('Bitdefender Endpoint', '7.9', 'Bitdefender', 'Dual Core', 4, 2, 0, 100, 'Device'),
('Windows 11 Pro', '23H2', 'Microsoft Corp', 'Dual Core', 4, 64, 0, 100, 'Device'),
('Steam Desktop', 'Latest', 'Valve', 'Any', 2, 1, 1, 0, 'User'), -- Prohibited
('BitTorrent', 'Latest', 'Rainberry', 'Any', 1, 1, 1, 0, 'User'); -- Prohibited

-- 2. SEED LICENSE POOLS (Linked to Software)
DECLARE @AdobeId INT = (SELECT TOP 1 SoftwareId FROM Softwares WHERE SoftwareName = 'Adobe Creative Cloud');
DECLARE @M365Id INT = (SELECT TOP 1 SoftwareId FROM Softwares WHERE SoftwareName = 'Microsoft M365 E5');
DECLARE @VSId INT = (SELECT TOP 1 SoftwareId FROM Softwares WHERE SoftwareName = 'Visual Studio Enterprise');
DECLARE @AutoCADId INT = (SELECT TOP 1 SoftwareId FROM Softwares WHERE SoftwareName = 'Autodesk AutoCAD');

INSERT INTO [SoftwareLicenses] ([SoftwareId], [TotalLicenses], [UsedLicenses], [LicenseType], [LicenseKey], [PurchaseCost], [ExpiryDate], [Status])
VALUES 
(@AdobeId, 50, 10, 'User', 'ADBE-2024-X921-KF92', 12500.00, DATEADD(MONTH, 3, GETDATE()), 'Active'),
(@M365Id, 250, 150, 'User', 'MSFT-M365-E5-ADMIN', 45000.00, DATEADD(MONTH, 8, GETDATE()), 'Active'),
(@VSId, 20, 5, 'Node', 'VS22-ENT-PROMO-123', 8000.00, DATEADD(MONTH, 1, GETDATE()), 'Active'),
(@AutoCADId, 10, 2, 'Node', 'ACAD-2024-PREMIUM', 15000.00, DATEADD(MONTH, 5, GETDATE()), 'Active');

-- 3. SEED VENDOR CONTRACTS
INSERT INTO [Contracts] ([ContractName], [VendorName], [ContractType], [StartDate], [EndDate], [ContractValue], [Terms], [Status])
VALUES 
('Enterprise Cloud Agreement', 'AWS', 'SaaS Subscription', GETDATE(), DATEADD(YEAR, 1, GETDATE()), 75000.00, '99.9% UpTime SLA', 'Active'),
('Global Hardware Maintenance', 'Dell Technologies', 'Maintenance', GETDATE(), DATEADD(MONTH, 2, GETDATE()), 12000.00, 'NBD On-site Support', 'Active'),
('Cyber Security Audit 2024', 'CrowdStrike', 'Maintenance', GETDATE(), DATEADD(MONTH, 11, GETDATE()), 35000.00, 'Global Monitoring', 'Active');

-- 4. SEED 30 ASSETS (with full detail for fiscal tracking)
DECLARE @i INT = 1;
WHILE @i <= 30
BEGIN
    INSERT INTO [Assets] (
        [AssetTag], [AssetType], [SerialNumber], [MACAddress], [CPU], [RAM_GB], [Storage_GB], 
        [Manufacturer], [ModelNumber], [PurchaseDate], [PurchasePrice], [CostCenter], [PO_Number], [GL_Code],
        [DepartmentId], [AssignedToUserId], [Status], [CreatedAt]
    )
    VALUES (
        'AST-' + CAST(1000 + @i AS VARCHAR),
        CASE WHEN @i % 3 = 0 THEN 'Laptop' WHEN @i % 3 = 1 THEN 'Workstation' ELSE 'Server' END,
        'SN-' + CAST(NEWID() AS VARCHAR(36)),
        '00:1A:2B:3C:4D:' + CAST(50 + @i AS VARCHAR(2)),
        CASE WHEN @i % 3 = 0 THEN 'Intel i7' WHEN @i % 3 = 1 THEN 'AMD Ryzen 9' ELSE 'Intel Xeon' END,
        CASE WHEN @i % 3 = 0 THEN 16 WHEN @i % 3 = 1 THEN 32 ELSE 128 END,
        CASE WHEN @i % 3 = 0 THEN 512 WHEN @i % 3 = 1 THEN 1024 ELSE 4096 END,
        CASE WHEN @i % 2 = 0 THEN 'Dell' ELSE 'HP' END,
        CASE WHEN @i % 3 = 0 THEN 'Precision' WHEN @i % 3 = 1 THEN 'ZBook' ELSE 'PowerEdge' END,
        DATEADD(MONTH, -(@i * 2), GETDATE()),
        1200 + (@i * 100),
        CASE WHEN @i % 3 = 0 THEN 'CC-INFRA' WHEN @i % 3 = 1 THEN 'CC-OPS' ELSE 'CC-HR' END,
        'PO-2024-' + CAST(100 + @i AS VARCHAR),
        'GL-7721' + CAST(@i % 5 AS VARCHAR),
        CASE WHEN @i % 5 = 0 THEN 21 WHEN @i % 5 = 1 THEN 22 WHEN @i % 5 = 2 THEN 23 WHEN @i % 5 = 3 THEN 24 ELSE 25 END,
        CASE WHEN @i % 5 = 0 THEN 20 WHEN @i % 5 = 1 THEN 21 WHEN @i % 5 = 2 THEN 22 WHEN @i % 5 = 3 THEN 23 ELSE 24 END,
        'Deployed',
        GETDATE()
    );
    SET @i = @i + 1;
END

-- 5. SEED INSTALLATIONS (Cross-linking Assets & Software for Audit Hub)
-- Link Adobe CC to first 5 laptops
INSERT INTO [SoftwareInstallations] ([SoftwareId], [AssetId], [LicenseId], [InstalledBy], [InstalledDate], [Status])
SELECT TOP 5 @AdobeId, AssetId, (SELECT TOP 1 LicenseId FROM SoftwareLicenses WHERE SoftwareId = @AdobeId), 21, GETDATE(), 'Active'
FROM Assets WHERE AssetType = 'Laptop' ORDER BY AssetId;

-- Link M365 to all devices
INSERT INTO [SoftwareInstallations] ([SoftwareId], [AssetId], [LicenseId], [InstalledBy], [InstalledDate], [Status])
SELECT @M365Id, AssetId, (SELECT TOP 1 LicenseId FROM SoftwareLicenses WHERE SoftwareId = @M365Id), 21, GETDATE(), 'Active'
FROM Assets;

-- Link Prohibited App (Steam) to one user (for verification)
DECLARE @SteamId INT = (SELECT TOP 1 SoftwareId FROM Softwares WHERE SoftwareName = 'Steam Desktop');
INSERT INTO [SoftwareInstallations] ([SoftwareId], [AssetId], [LicenseId], [InstalledBy], [InstalledDate], [Status])
SELECT TOP 1 @SteamId, AssetId, NULL, 21, GETDATE(), 'Active'
FROM Assets WHERE AssignedToUserId = 20;

GO
