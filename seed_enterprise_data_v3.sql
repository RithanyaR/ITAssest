-- ULTIMATE ENTERPRISE DATA SEED (v3.0)
-- Flow: Softwares -> Licenses -> Contracts -> Assets -> Installations
-- Covers ALL 27+ details for a truly "Full" system experience.

USE [ITAssetSoftwareManagement];
GO

-- 1. CLEAN RE-SEED
DELETE FROM SoftwareRequests;
DELETE FROM SoftwareInstallations;
DELETE FROM SoftwareLicenses;
DELETE FROM Assets;
DELETE FROM Contracts;
DELETE FROM Softwares;

-- 2. ENHANCED SOFTWARE MASTER (15+ Records)
INSERT INTO [Softwares] ([SoftwareName], [Vendor], [Version], [LicenseType], [LicenseKey], [MinCPU], [MinRAM_GB], [MinStorage_GB], [IsRestricted], [IsProhibited], [UsageThreshold])
VALUES 
('Adobe Creative Cloud', 'Adobe Systems', '2024.1', 'User', 'ADBE-2024-X921-KF92', 'Quad Core', 16, 20, 0, 0, 90),
('Microsoft M365 E5', 'Microsoft Corp', 'Subscription', 'User', 'MSFT-M365-E5-ADMIN', 'Dual Core', 8, 10, 0, 0, 95),
('Visual Studio Enterprise', 'Microsoft Corp', '2022', 'Node', 'VS22-ENT-PROMO-123', 'Quad Core', 32, 50, 0, 0, 80),
('Autodesk AutoCAD', 'Autodesk Inc', '2024', 'Node', 'ACAD-2024-PREMIUM', 'Hex Core', 32, 100, 0, 0, 70),
('IntelliJ IDEA Ultimate', 'JetBrains', '2023.3', 'User', 'JB-IDEA-ULT-2024', 'Dual Core', 16, 5, 0, 0, 85),
('Slack Enterprise Grid', 'Slack Technologies', 'Latest', 'User', 'SLACK-ENT-G1', 'Any', 4, 1, 0, 0, 98),
('Zoom Desktop Pro', 'Zoom Video', '5.17', 'User', 'ZOOM-PRO-99', 'Any', 4, 1, 0, 0, 95),
('Docker Desktop', 'Docker Inc', '4.27', 'Node', 'DOCKER-ENT-KEY', 'Dual Core', 8, 10, 0, 0, 70),
('Bitdefender Endpoint', 'Bitdefender', '7.9', 'Device', 'BD-SEC-2024-MAX', 'Dual Core', 4, 2, 0, 0, 100),
('Windows 11 Pro', 'Microsoft Corp', '23H2', 'Device', 'WIN11-PRO-RETAIL', 'Dual Core', 4, 64, 0, 0, 100),
('Steam Desktop', 'Valve', 'Latest', 'User', 'NONE', 'Any', 2, 1, 0, 1, 0), -- PROHIBITED
('BitTorrent', 'Rainberry', 'Latest', 'User', 'NONE', 'Any', 1, 1, 0, 1, 0), -- PROHIBITED
('Postman Enterprise', 'Postman Inc', '10.x', 'User', 'POST-ENT-1', 'Dual Core', 8, 2, 0, 0, 90),
('Tableau Desktop', 'Salesforce', '2023.3', 'User', 'TABLEAU-2024-VIZ', 'Quad Core', 16, 10, 1, 0, 80),
('Salesforce Data Loader', 'Salesforce', '60.0', 'User', 'SF-DL-OPEN', 'Dual Core', 4, 1, 0, 0, 90);

-- 3. ENHANCED LICENSE POOLS (Linked to Software)
DECLARE @AdobeId INT = (SELECT TOP 1 SoftwareId FROM Softwares WHERE SoftwareName = 'Adobe Creative Cloud');
DECLARE @M365Id INT = (SELECT TOP 1 SoftwareId FROM Softwares WHERE SoftwareName = 'Microsoft M365 E5');
DECLARE @VSId INT = (SELECT TOP 1 SoftwareId FROM Softwares WHERE SoftwareName = 'Visual Studio Enterprise');

INSERT INTO [SoftwareLicenses] ([SoftwareId], [TotalLicenses], [UsedLicenses], [PurchaseDate], [ExpiryDate], [LicenseType], [LicenseKey], [PurchaseCost], [InvoiceNumber], [VendorContact], [Status])
VALUES 
(@AdobeId, 50, 0, DATEADD(MONTH, -1, GETDATE()), DATEADD(MONTH, 11, GETDATE()), 'User', 'ADBE-MASTER-KEY', 12500.00, 'INV-AD01', 'support@adobe.com', 'Active'),
(@M365Id, 500, 0, DATEADD(MONTH, -6, GETDATE()), DATEADD(MONTH, 6, GETDATE()), 'User', 'MSFT-M365-E5-ADMIN', 85000.00, 'INV-MS01', 'enterprise-support@microsoft.com', 'Active'),
(@VSId, 25, 0, DATEADD(MONTH, -2, GETDATE()), DATEADD(MONTH, 1, GETDATE()), 'Node', 'VS22-ENT-001', 15000.00, 'INV-MS02', 'enterprise-support@microsoft.com', 'Active');

-- 4. VENDOR CONTRACTS
INSERT INTO [Contracts] ([ContractName], [VendorName], [ContractType], [StartDate], [EndDate], [ContractValue], [Terms], [Status])
VALUES 
('AWS Enterprise Support', 'Amazon Web Services', 'SaaS Subscription', GETDATE(), DATEADD(YEAR, 1, GETDATE()), 120000.00, 'Global premium support, 15min response time', 'Active'),
('Dell Platinum Support', 'Dell Technologies', 'Maintenance', GETDATE(), DATEADD(MONTH, 2, GETDATE()), 18000.00, 'Next Business Day On-Site hardware replacement', 'Active'),
('CrowdStrike Falcon', 'CrowdStrike', 'Maintenance', GETDATE(), DATEADD(MONTH, 11, GETDATE()), 45000.00, '24/7 EDR Monitoring and Response', 'Active'),
('Office Lease - Building A', 'RealEstate Co', 'Lease', GETDATE(), DATEADD(YEAR, 2, GETDATE()), 500000.00, 'Corporate HQ Facility Lease', 'Active');

-- 5. SEED 50 ASSETS (FULL 27+ DETAILS)
DECLARE @i INT = 1;
WHILE @i <= 50
BEGIN
    INSERT INTO [Assets] (
        [AssetTag], [AssetType], [SerialNumber], [MACAddress], [CPU], [RAM_GB], [Storage_GB], 
        [Manufacturer], [ModelNumber], [PurchaseDate], [WarrantyExpiry], [PurchasePrice], 
        [Specifications], [Location], [CostCenter], [PO_Number], [GL_Code], [MaintenanceContractId],
        [DepartmentId], [AssignedToUserId], [Status], [CreatedAt]
    )
    VALUES (
        'AST-' + CAST(1000 + @i AS VARCHAR),
        CASE WHEN @i % 3 = 0 THEN 'Laptop' WHEN @i % 3 = 1 THEN 'Workstation' ELSE 'Server' END,
        'SN-' + CAST(NEWID() AS VARCHAR(36)),
        '00:AA:BB:CC:DD:' + CAST(10 + @i AS VARCHAR(2)),
        CASE WHEN @i % 3 = 0 THEN 'Intel i9-13900K' WHEN @i % 3 = 1 THEN 'AMD Threadripper 5995WX' ELSE 'Intel Xeon Platinum' END,
        CASE WHEN @i % 3 = 0 THEN 32 WHEN @i % 3 = 1 THEN 64 ELSE 256 END,
        CASE WHEN @i % 3 = 0 THEN 1024 WHEN @i % 3 = 1 THEN 2048 ELSE 8192 END,
        CASE WHEN @i % 2 = 0 THEN 'Dell' ELSE 'HP' END,
        CASE WHEN @i % 3 = 0 THEN 'XPS 15 Premium' WHEN @i % 3 = 1 THEN 'ThinkStation P620' ELSE 'PowerEdge R750' END,
        DATEADD(MONTH, -(@i * 1), GETDATE()),
        DATEADD(YEAR, 3, DATEADD(MONTH, -(@i * 1), GETDATE())),
        1500 + (@i * 150),
        'High performance configuration for enterprise computing',
        CASE WHEN @i % 2 = 0 THEN 'New York HQ' ELSE 'London Branch' END,
        CASE WHEN @i % 3 = 0 THEN 'CC-INFRA-404' WHEN @i % 3 = 1 THEN 'CC-FIN-202' ELSE 'CC-HR-101' END,
        'PO-ENT-' + CAST(5000 + @i AS VARCHAR),
        'GL-992' + CAST(@i % 10 AS VARCHAR),
        CASE WHEN @i % 4 = 0 THEN 2 ELSE NULL END, -- Dell Platinum Support reference
        CASE WHEN @i % 5 = 0 THEN 21 WHEN @i % 5 = 1 THEN 22 WHEN @i % 5 = 2 THEN 23 WHEN @i % 5 = 3 THEN 24 ELSE 25 END,
        CASE WHEN @i % 5 = 0 THEN 20 WHEN @i % 5 = 1 THEN 21 WHEN @i % 5 = 2 THEN 22 WHEN @i % 5 = 3 THEN 23 ELSE 24 END,
        'Deployed',
        GETDATE()
    );
    SET @i = @i + 1;
END

-- 6. FULL INSTALLATION RECONCILIATION
-- Every Laptop gets M365 and Windows 11
INSERT INTO [SoftwareInstallations] ([SoftwareId], [AssetId], [LicenseId], [InstalledBy], [InstalledDate], [Status])
SELECT (SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Microsoft M365 E5'), AssetId, (SELECT LicenseId FROM SoftwareLicenses WHERE SoftwareId = (SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Microsoft M365 E5')), 21, GETDATE(), 'Active'
FROM Assets WHERE AssetType = 'Laptop';

INSERT INTO [SoftwareInstallations] ([SoftwareId], [AssetId], [LicenseId], [InstalledBy], [InstalledDate], [Status])
SELECT (SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Windows 11 Pro'), AssetId, NULL, 21, GETDATE(), 'Active'
FROM Assets WHERE AssetType IN ('Laptop', 'Workstation');

-- Specific High-Cost installations
INSERT INTO [SoftwareInstallations] ([SoftwareId], [AssetId], [LicenseId], [InstalledBy], [InstalledDate], [Status])
SELECT TOP 10 (SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Adobe Creative Cloud'), AssetId, (SELECT LicenseId FROM SoftwareLicenses WHERE SoftwareId = (SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Adobe Creative Cloud')), 21, GETDATE(), 'Active'
FROM Assets WHERE AssetType = 'Workstation' ORDER BY AssetId DESC;

-- Prohibited Apps for Audit demonstration
INSERT INTO [SoftwareInstallations] ([SoftwareId], [AssetId], [LicenseId], [InstalledBy], [InstalledDate], [Status])
SELECT TOP 3 (SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'BitTorrent'), AssetId, NULL, 21, GETDATE(), 'Active'
FROM Assets WHERE AssetType = 'Laptop' AND AssignedToUserId = 22;

GO

-- 7. SEED SOFTWARE REQUESTS (FULFILLMENT QUEUE)
-- Need specific "Approved" + "Pending" status to show up in Dashboard Queue
INSERT INTO [SoftwareRequests] ([SoftwareId], [RequestedByUserId], [Status], [ManagerApprovalStatus], [RequestDate], [Description])
VALUES 
-- 1. Approved but Pending Install (Should appear in Queue)
((SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Visual Studio Enterprise'), 22, 'Pending', 'Approved', DATEADD(DAY, -2, GETDATE()), 'Required for new .NET project development'),
((SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Docker Desktop'), 23, 'Pending', 'Approved', DATEADD(DAY, -1, GETDATE()), 'Containerization for microservices'),
((SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Adobe Creative Cloud'), 24, 'Pending', 'Approved', DATEADD(HOUR, -4, GETDATE()), 'Marketing assets creation'),

-- 2. Pending Manager Approval (Should NOT appear in Fulfillment Queue, but in Manager Queue)
((SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'Postman Enterprise'), 25, 'Pending', 'Pending', GETDATE(), 'API Testing tools'),

-- 3. Rejected (History)
((SELECT SoftwareId FROM Softwares WHERE SoftwareName = 'BitTorrent'), 22, 'Rejected', 'Rejected', DATEADD(DAY, -5, GETDATE()), 'File sharing - Personal use');

GO
