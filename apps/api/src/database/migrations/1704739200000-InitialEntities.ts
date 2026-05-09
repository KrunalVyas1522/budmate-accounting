import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialEntities1704739200000 implements MigrationInterface {
  name = 'InitialEntities1704739200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Expenses table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS expenses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        expense_number VARCHAR(50) NOT NULL,
        expense_date DATE NOT NULL,
        category VARCHAR(50) DEFAULT 'MISCELLANEOUS',
        description VARCHAR(255) NOT NULL,
        amount DECIMAL(10,2) DEFAULT 0,
        tax_amount DECIMAL(10,2) DEFAULT 0,
        total_amount DECIMAL(10,2) DEFAULT 0,
        payment_method VARCHAR(20) DEFAULT 'CASH',
        status VARCHAR(20) DEFAULT 'DRAFT',
        employee_id UUID,
        vendor_id UUID,
        receipt_url VARCHAR(255),
        reference_number VARCHAR(50),
        notes TEXT,
        is_billable BOOLEAN DEFAULT FALSE,
        billed_to_invoice_id UUID,
        bill_id UUID,
        vendor_gstin VARCHAR(15),
        cgst_amount DECIMAL(10,2) DEFAULT 0,
        sgst_amount DECIMAL(10,2) DEFAULT 0,
        igst_amount DECIMAL(10,2) DEFAULT 0,
        created_by UUID NOT NULL,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        approved_at TIMESTAMP,
        approved_by UUID,
        CONSTRAINT fk_expenses_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `);

    // Purchases table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS purchases (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        purchase_number VARCHAR(50) NOT NULL,
        vendor_invoice_number VARCHAR(50),
        purchase_date DATE NOT NULL,
        due_date DATE NOT NULL,
        vendor_id UUID NOT NULL,
        vendor_snapshot JSONB,
        items JSONB,
        subtotal DECIMAL(10,2) DEFAULT 0,
        total_tax_amount DECIMAL(10,2) DEFAULT 0,
        total_amount DECIMAL(10,2) DEFAULT 0,
        discount_amount DECIMAL(10,2) DEFAULT 0,
        amount_paid DECIMAL(10,2) DEFAULT 0,
        balance_due DECIMAL(10,2) DEFAULT 0,
        tax_breakup JSONB,
        notes TEXT,
        terms_and_conditions TEXT,
        status VARCHAR(20) DEFAULT 'DRAFT',
        payment_status VARCHAR(20) DEFAULT 'PENDING',
        cancellation_reason VARCHAR(100),
        created_by UUID NOT NULL,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        sent_at TIMESTAMP,
        paid_at TIMESTAMP,
        CONSTRAINT fk_purchases_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `);

    // Employees table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        employee_code VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(20),
        pan VARCHAR(20),
        aadhaar_number VARCHAR(20),
        uan_number VARCHAR(20),
        esic_number VARCHAR(20),
        date_of_joining DATE NOT NULL,
        date_of_birth DATE,
        status VARCHAR(20) DEFAULT 'ACTIVE',
        employment_type VARCHAR(20) DEFAULT 'FULL_TIME',
        department VARCHAR(100),
        designation VARCHAR(100),
        reporting_manager_id VARCHAR(255),
        address_line1 VARCHAR(255),
        address_line2 VARCHAR(255),
        city VARCHAR(100),
        state VARCHAR(100),
        pincode VARCHAR(10),
        bank_name VARCHAR(100),
        account_number VARCHAR(20),
        ifsc VARCHAR(11),
        payment_frequency VARCHAR(20) DEFAULT 'MONTHLY',
        basic_salary DECIMAL(12,2) DEFAULT 0,
        hra_amount DECIMAL(12,2) DEFAULT 0,
        conveyance_allowance DECIMAL(12,2) DEFAULT 0,
        medical_allowance DECIMAL(12,2) DEFAULT 0,
        special_allowance DECIMAL(12,2) DEFAULT 0,
        other_allowances DECIMAL(12,2) DEFAULT 0,
        gross_salary DECIMAL(12,2) DEFAULT 0,
        pf_employee_contribution DECIMAL(12,2) DEFAULT 0,
        pf_employer_contribution DECIMAL(12,2) DEFAULT 0,
        esi_employee_contribution DECIMAL(12,2) DEFAULT 0,
        esi_employer_contribution DECIMAL(12,2) DEFAULT 0,
        professional_tax DECIMAL(12,2) DEFAULT 0,
        tds_amount DECIMAL(12,2) DEFAULT 0,
        other_deductions DECIMAL(12,2) DEFAULT 0,
        net_salary DECIMAL(12,2) DEFAULT 0,
        cost_to_company DECIMAL(12,2) DEFAULT 0,
        notes TEXT,
        created_by UUID NOT NULL,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        terminated_at TIMESTAMP,
        CONSTRAINT fk_employees_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `);

    // Payslips table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS payslips (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        payslip_number VARCHAR(50) UNIQUE NOT NULL,
        employee_id UUID NOT NULL,
        month INTEGER NOT NULL,
        year INTEGER NOT NULL,
        working_days INTEGER,
        days_present INTEGER,
        days_absent INTEGER DEFAULT 0,
        leave_days INTEGER DEFAULT 0,
        overtime_hours INTEGER DEFAULT 0,
        overtime_amount DECIMAL(12,2) DEFAULT 0,
        basic_salary DECIMAL(12,2) DEFAULT 0,
        hra_amount DECIMAL(12,2) DEFAULT 0,
        conveyance_allowance DECIMAL(12,2) DEFAULT 0,
        medical_allowance DECIMAL(12,2) DEFAULT 0,
        special_allowance DECIMAL(12,2) DEFAULT 0,
        other_allowances DECIMAL(12,2) DEFAULT 0,
        bonus_amount DECIMAL(12,2) DEFAULT 0,
        total_earnings DECIMAL(12,2) DEFAULT 0,
        pf_employee_contribution DECIMAL(12,2) DEFAULT 0,
        esi_employee_contribution DECIMAL(12,2) DEFAULT 0,
        professional_tax DECIMAL(12,2) DEFAULT 0,
        tds_deduction DECIMAL(12,2) DEFAULT 0,
        advance_deduction DECIMAL(12,2) DEFAULT 0,
        other_deductions DECIMAL(12,2) DEFAULT 0,
        total_deductions DECIMAL(12,2) DEFAULT 0,
        net_salary DECIMAL(12,2) DEFAULT 0,
        status VARCHAR(20) DEFAULT 'DRAFT',
        payment_date DATE,
        payment_reference VARCHAR(50),
        notes TEXT,
        created_by UUID NOT NULL,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        generated_at TIMESTAMP,
        sent_at TIMESTAMP,
        CONSTRAINT fk_payslips_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
        CONSTRAINT fk_payslips_employee FOREIGN KEY (employee_id) REFERENCES employees(id)
      )
    `);

    // Payments table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        payment_number VARCHAR(50) UNIQUE NOT NULL,
        type VARCHAR(20) NOT NULL,
        entity_type VARCHAR(20) NOT NULL,
        entity_id UUID NOT NULL,
        contact_id UUID,
        amount DECIMAL(12,2) NOT NULL,
        currency VARCHAR(3) DEFAULT 'INR',
        method VARCHAR(20) NOT NULL,
        status VARCHAR(20) DEFAULT 'COMPLETED',
        payment_date DATE NOT NULL,
        bank_account_id UUID,
        reference_number VARCHAR(100),
        transaction_id VARCHAR(100),
        description TEXT,
        notes TEXT,
        receipt_url VARCHAR(255),
        is_reconciled BOOLEAN DEFAULT FALSE,
        reconciled_at TIMESTAMP,
        created_by UUID NOT NULL,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_payments_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `);

    // Bank Accounts table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS bank_accounts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        bank_name VARCHAR(100) NOT NULL,
        account_holder_name VARCHAR(100) NOT NULL,
        account_number VARCHAR(20) NOT NULL,
        ifsc VARCHAR(11) NOT NULL,
        branch VARCHAR(100),
        account_type VARCHAR(20) DEFAULT 'CURRENT',
        status VARCHAR(20) DEFAULT 'ACTIVE',
        opening_balance DECIMAL(12,2) DEFAULT 0,
        balance DECIMAL(12,2) DEFAULT 0,
        as_of_date DATE,
        upi_id VARCHAR(20),
        description TEXT,
        is_default BOOLEAN DEFAULT TRUE,
        created_by UUID NOT NULL,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        closed_at TIMESTAMP,
        CONSTRAINT fk_bank_accounts_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `);

    // CRM Leads table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS crm_leads (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(20),
        company VARCHAR(255),
        source VARCHAR(20) DEFAULT 'OTHER',
        status VARCHAR(20) DEFAULT 'NEW',
        priority VARCHAR(20) DEFAULT 'MEDIUM',
        estimated_value DECIMAL(12,2) DEFAULT 0,
        probability INTEGER DEFAULT 0,
        assigned_to UUID,
        expected_close_date DATE,
        actual_close_date DATE,
        notes TEXT,
        lost_reason TEXT,
        converted_to_contact_id UUID,
        converted_to_invoice_id UUID,
        converted_at TIMESTAMP,
        created_by UUID NOT NULL,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_contacted_at TIMESTAMP,
        CONSTRAINT fk_crm_leads_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `);

    // GST Returns table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS gst_returns (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        gstr_type VARCHAR(20) NOT NULL,
        year INTEGER NOT NULL,
        month INTEGER NOT NULL,
        period_label VARCHAR(20) NOT NULL,
        status VARCHAR(20) DEFAULT 'NOT_FILED',
        due_date DATE,
        filing_date DATE,
        acknowledgement_number VARCHAR(50),
        irn VARCHAR(64),
        taxable_value DECIMAL(12,2) DEFAULT 0,
        total_igst DECIMAL(12,2) DEFAULT 0,
        total_cgst DECIMAL(12,2) DEFAULT 0,
        total_sgst DECIMAL(12,2) DEFAULT 0,
        total_cess DECIMAL(12,2) DEFAULT 0,
        total_tax_amount DECIMAL(12,2) DEFAULT 0,
        itc_igst DECIMAL(12,2) DEFAULT 0,
        itc_cgst DECIMAL(12,2) DEFAULT 0,
        itc_sgst DECIMAL(12,2) DEFAULT 0,
        itc_cess DECIMAL(12,2) DEFAULT 0,
        total_itc DECIMAL(12,2) DEFAULT 0,
        tax_payable DECIMAL(12,2) DEFAULT 0,
        tax_paid DECIMAL(12,2) DEFAULT 0,
        late_fees DECIMAL(12,2) DEFAULT 0,
        interest DECIMAL(12,2) DEFAULT 0,
        filing_data JSONB,
        notes TEXT,
        created_by UUID NOT NULL,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        filed_at TIMESTAMP,
        filed_by UUID,
        CONSTRAINT fk_gst_returns_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `);

    // Compliance Reminders table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS compliance_reminders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        compliance_type VARCHAR(30) DEFAULT 'OTHER',
        title VARCHAR(255) NOT NULL,
        description TEXT,
        due_date DATE NOT NULL,
        priority VARCHAR(20) DEFAULT 'MEDIUM',
        status VARCHAR(20) DEFAULT 'PENDING',
        days_before_reminder INTEGER DEFAULT 0,
        email_notification BOOLEAN DEFAULT TRUE,
        sms_notification BOOLEAN DEFAULT FALSE,
        assigned_to UUID,
        related_entity_id UUID,
        related_entity_type VARCHAR(50),
        completed_at TIMESTAMP,
        completed_by UUID,
        completion_notes TEXT,
        document_url VARCHAR(255),
        is_recurring BOOLEAN DEFAULT FALSE,
        recurrence_pattern VARCHAR(20),
        parent_reminder_id INTEGER,
        created_by UUID NOT NULL,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_compliance_reminders_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `);

    // Scanned Documents table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS scanned_documents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        original_filename VARCHAR(255) NOT NULL,
        file_url VARCHAR(500) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        file_size BIGINT NOT NULL,
        document_type VARCHAR(20) DEFAULT 'OTHER',
        status VARCHAR(20) DEFAULT 'PENDING',
        ocr_confidence_score INTEGER DEFAULT 0,
        ocr_raw_text TEXT,
        extracted_data JSONB,
        extracted_data_status VARCHAR(20) DEFAULT 'PENDING_REVIEW',
        extracted_entity_id UUID,
        extracted_entity_type VARCHAR(50),
        extracted_vendor_name VARCHAR(255),
        extracted_vendor_gstin VARCHAR(15),
        extracted_invoice_number VARCHAR(50),
        extracted_invoice_date DATE,
        extracted_total_amount DECIMAL(12,2),
        notes TEXT,
        tags VARCHAR(255),
        uploaded_by UUID NOT NULL,
        updated_by UUID,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        processed_at TIMESTAMP,
        verified_at TIMESTAMP,
        verified_by UUID,
        CONSTRAINT fk_scanned_documents_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `);

    // Items table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL,
        sku VARCHAR(50),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        item_type VARCHAR(20) DEFAULT 'PRODUCT',
        hsn_code VARCHAR(8),
        unit VARCHAR(20) DEFAULT 'NOS',
        sale_price DECIMAL(10,2) DEFAULT 0,
        purchase_price DECIMAL(10,2) DEFAULT 0,
        tax_rate DECIMAL(5,2) DEFAULT 0,
        status BOOLEAN DEFAULT TRUE,
        track_inventory BOOLEAN DEFAULT FALSE,
        opening_stock DECIMAL(12,2) DEFAULT 0,
        stock DECIMAL(12,2) DEFAULT 0,
        low_stock_alert DECIMAL(12,2) DEFAULT 0,
        category VARCHAR(255),
        image_url VARCHAR(500),
        created_by UUID NOT NULL,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_items_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
      )
    `);

    // Create indexes
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_expenses_tenant_date ON expenses(tenant_id, expense_date)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_expenses_tenant_status ON expenses(tenant_id, status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_purchases_tenant_date ON purchases(tenant_id, purchase_date)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_purchases_tenant_status ON purchases(tenant_id, status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_employees_tenant_status ON employees(tenant_id, status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_payslips_tenant_employee ON payslips(tenant_id, employee_id)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_payments_tenant_date ON payments(tenant_id, payment_date)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_bank_accounts_tenant_status ON bank_accounts(tenant_id, status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_crm_leads_tenant_status ON crm_leads(tenant_id, status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_gst_returns_tenant_year_month ON gst_returns(tenant_id, year, month)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_compliance_reminders_tenant_due ON compliance_reminders(tenant_id, due_date)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_scanned_documents_tenant_status ON scanned_documents(tenant_id, status)`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_items_tenant_status ON items(tenant_id, status)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS items`);
    await queryRunner.query(`DROP TABLE IF EXISTS scanned_documents`);
    await queryRunner.query(`DROP TABLE IF EXISTS compliance_reminders`);
    await queryRunner.query(`DROP TABLE IF EXISTS gst_returns`);
    await queryRunner.query(`DROP TABLE IF EXISTS crm_leads`);
    await queryRunner.query(`DROP TABLE IF EXISTS bank_accounts`);
    await queryRunner.query(`DROP TABLE IF EXISTS payments`);
    await queryRunner.query(`DROP TABLE IF EXISTS payslips`);
    await queryRunner.query(`DROP TABLE IF EXISTS employees`);
    await queryRunner.query(`DROP TABLE IF EXISTS purchases`);
    await queryRunner.query(`DROP TABLE IF EXISTS expenses`);
  }
}
