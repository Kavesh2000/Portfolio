-- Create tables for Leave Management System
-- Uses the current database (LeaveApp or OnitRights)

-- Employees table
IF OBJECT_ID('dbo.Employees', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Employees (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        national_id VARCHAR(50) NULL,
        phone VARCHAR(20) NULL,
        gender VARCHAR(20) NULL,
        department VARCHAR(100) NULL,
        role VARCHAR(50) NOT NULL,
        email VARCHAR(200) NULL,
        password VARCHAR(256) NOT NULL,
        reporting_to VARCHAR(50) NULL,
        leave_balance_annual DECIMAL(5,2) DEFAULT 18.0,
        leave_balance_sick DECIMAL(5,2) DEFAULT 10.0,
        leave_balance_maternity DECIMAL(5,2) DEFAULT 90.0,
        leave_balance_paternity DECIMAL(5,2) DEFAULT 14.0
    );
END

IF OBJECT_ID('dbo.LeaveRequests', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.LeaveRequests (
        id INT IDENTITY(1,1) PRIMARY KEY,
        employee_id INT NOT NULL,
        leave_type VARCHAR(50) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        total_days DECIMAL(5,2) NOT NULL,
        is_half_day BIT DEFAULT 0,
        reason VARCHAR(1000) NULL,
        attachment VARCHAR(500) NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Pending',
        takeover_email VARCHAR(200) NULL,
        hr_status VARCHAR(50) NULL DEFAULT 'Pending',
        hod_status VARCHAR(50) NULL DEFAULT 'Pending',
        admin_status VARCHAR(50) NULL DEFAULT 'Pending',
        hr_comment VARCHAR(1000) NULL,
        hod_comment VARCHAR(1000) NULL,
        admin_comment VARCHAR(1000) NULL,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        CONSTRAINT FK_LeaveRequests_Employee FOREIGN KEY (employee_id) REFERENCES dbo.Employees(id)
    );
END
ELSE
BEGIN
    -- Add new columns if they don't exist
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LeaveRequests') AND name = 'total_days')
    BEGIN
        ALTER TABLE dbo.LeaveRequests ADD total_days DECIMAL(5,2) NULL;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LeaveRequests') AND name = 'is_half_day')
    BEGIN
        ALTER TABLE dbo.LeaveRequests ADD is_half_day BIT DEFAULT 0;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LeaveRequests') AND name = 'attachment')
    BEGIN
        ALTER TABLE dbo.LeaveRequests ADD attachment VARCHAR(500) NULL;
    END
    -- Add takeover_email column if it doesn't exist
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LeaveRequests') AND name = 'takeover_email')
    BEGIN
        ALTER TABLE dbo.LeaveRequests ADD takeover_email VARCHAR(200) NULL;
    END
    -- Add comment columns if they don't exist
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LeaveRequests') AND name = 'hr_comment')
    BEGIN
        ALTER TABLE dbo.LeaveRequests ADD hr_comment VARCHAR(1000) NULL;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LeaveRequests') AND name = 'hod_comment')
    BEGIN
        ALTER TABLE dbo.LeaveRequests ADD hod_comment VARCHAR(1000) NULL;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LeaveRequests') AND name = 'admin_comment')
    BEGIN
        ALTER TABLE dbo.LeaveRequests ADD admin_comment VARCHAR(1000) NULL;
    END
END

-- Add national_id and phone columns to Employees if they don't exist
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.Employees') AND name = 'national_id')
BEGIN
    ALTER TABLE dbo.Employees ADD national_id VARCHAR(50) NULL;
END
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.Employees') AND name = 'phone')
BEGIN
    ALTER TABLE dbo.Employees ADD phone VARCHAR(20) NULL;
END

-- AuditLogs table
IF OBJECT_ID('dbo.AuditLogs', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.AuditLogs (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NULL,
        employee_id VARCHAR(50) NULL,
        user_name VARCHAR(200) NULL,
        role VARCHAR(50) NULL,
        action VARCHAR(500) NOT NULL,
        details VARCHAR(1000) NULL,
        ip_address VARCHAR(50) NULL,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE()
    );
END
ELSE
BEGIN
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.AuditLogs') AND name = 'user_id')
    BEGIN
        ALTER TABLE dbo.AuditLogs ADD user_id INT NULL;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.AuditLogs') AND name = 'employee_id')
    BEGIN
        ALTER TABLE dbo.AuditLogs ADD employee_id VARCHAR(50) NULL;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.AuditLogs') AND name = 'user_name')
    BEGIN
        ALTER TABLE dbo.AuditLogs ADD user_name VARCHAR(200) NULL;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.AuditLogs') AND name = 'role')
    BEGIN
        ALTER TABLE dbo.AuditLogs ADD role VARCHAR(50) NULL;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.AuditLogs') AND name = 'action')
    BEGIN
        ALTER TABLE dbo.AuditLogs ADD action VARCHAR(500) NOT NULL;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.AuditLogs') AND name = 'details')
    BEGIN
        ALTER TABLE dbo.AuditLogs ADD details VARCHAR(1000) NULL;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.AuditLogs') AND name = 'ip_address')
    BEGIN
        ALTER TABLE dbo.AuditLogs ADD ip_address VARCHAR(50) NULL;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('dbo.AuditLogs') AND name = 'created_at')
    BEGIN
        ALTER TABLE dbo.AuditLogs ADD created_at DATETIME2 NOT NULL DEFAULT GETDATE();
    END
END
MERGE dbo.Employees AS target
USING (VALUES
    ('EMP001', 'Admin User', '12345678901', '+254712345678', 'Other', 'Administration', 'Admin', 'admin@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', NULL),
    ('EMP002', 'HR User', '98765432101', '+254787654321', 'Female', 'Human Resources', 'HR', 'hr@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP001'),
    ('EMP003', 'HOD User', '55555555555', '+254701234567', 'Male', 'ICT', 'HOD', 'hod@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP001'),
    ('EMP004', 'Employee User', '44444444444', '+254702345678', 'Male', 'ICT', 'Employee', 'employee@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),

    ('EMP010', 'Stevaniah Kavela', '10012345678', '+254720123456', 'Female', 'ICT', 'Employee', 'stevaniah.kavela@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP011', 'Mercy Mukhwana', '10112345678', '+254722345678', 'Female', 'ICT', 'Employee', 'mercy.mukhwana@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP012', 'Eric Mokaya', '10212345678', '+254725123456', 'Male', 'ICT', 'HOD', 'eric.mokaya@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP001'),

    ('EMP020', 'Caroline Ngugi', '20012345678', '+254730345678', 'Female', 'Branch', 'Employee', 'caroline.ngugi@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP021', 'Lilian Kimani', '20112345678', '+254731234567', 'Female', 'Branch', 'Employee', 'lilian.kimani@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP022', 'Maureen Kerubo', '20212345678', '+254732345678', 'Female', 'Branch', 'Employee', 'maureen.kerubo@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP023', 'Alice Muthoni', '20312345678', '+254733345678', 'Female', 'Branch', 'Employee', 'alice.muthoni@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP024', 'Michael Mureithi', '20412345678', '+254734345678', 'Male', 'Branch', 'Employee', 'michael.mureithi@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),

    ('EMP030', 'Patrick Ndegwa', '30012345678', '+254740345678', 'Male', 'Finance', 'Employee', 'patrick.ndegwa@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP031', 'Margaret Njeri', '30112345678', '+254741345678', 'Female', 'Finance', 'Employee', 'margaret.njeri@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP032', 'Elizabeth Mungai', '30212345678', '+254742345678', 'Female', 'Finance', 'HR', 'elizabeth.mungai@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP001'),

    ('EMP040', 'Juliana Jeptoo', '40012345678', '+254750345678', 'Female', 'Customer Service', 'Employee', 'juliana.jeptoo@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP041', 'Faith Bonareri', '40112345678', '+254751345678', 'Female', 'Customer Service', 'Employee', 'faith.bonareri@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP042', 'Patience Mutunga', '40212345678', '+254752345678', 'Female', 'Customer Service', 'Employee', 'patience.mutunga@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP043', 'Eva Mukami', '40312345678', '+254753345678', 'Female', 'Customer Service', 'Employee', 'eva.mukami@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),
    ('EMP044', 'Peter Kariuki', '40412345678', '+254754345678', 'Male', 'Customer Service', 'Employee', 'peter.kariuki@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),

    ('EMP050', 'Clive Odame', '50012345678', '+254745345678', 'Male', 'Legal', 'Employee', 'clive.odame@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002'),

    ('EMP060', 'Bonface Kioko', '60012345678', '+254760345678', 'Male', 'Security', 'Employee', 'bonface.kioko@example.com', '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6', 'EMP002')
) AS source (employee_id, name, national_id, phone, gender, department, role, email, password, reporting_to)
ON target.employee_id = source.employee_id
WHEN NOT MATCHED BY TARGET THEN
    INSERT (employee_id, name, national_id, phone, gender, department, role, email, password, reporting_to)
    VALUES (source.employee_id, source.name, source.national_id, source.phone, source.gender, source.department, source.role, source.email, source.password, source.reporting_to);

-- Password Reset Tokens table
IF OBJECT_ID('dbo.PasswordResetTokens', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.PasswordResetTokens (
        id INT IDENTITY(1,1) PRIMARY KEY,
        employee_email VARCHAR(200) NOT NULL,
        token VARCHAR(256) NOT NULL UNIQUE,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        expires_at DATETIME2 NOT NULL,
        used INT DEFAULT 0
    );
END
