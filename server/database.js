const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'billing.db');

let db;

function getDatabase() {
  if (!db) {
    db = new sqlite3.Database(DB_PATH);
  }
  return db;
}

function initializeDatabase() {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    
    // Create tables
    const createTables = `
      -- Customers table
      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Sales Orders table
      CREATE TABLE IF NOT EXISTS sales_orders (
        so_id TEXT PRIMARY KEY,
        customer_id TEXT NOT NULL,
        billing_day INTEGER NOT NULL,
        billing_frequency TEXT NOT NULL CHECK (billing_frequency IN ('monthly', 'quarterly', 'yearly', 'half-yearly')),
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        rate_per_unit_per_month DECIMAL(10,2) NOT NULL,
        units_per_month INTEGER NOT NULL,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers (id)
      );

      -- UAD (Usage Agreement Data) table
      CREATE TABLE IF NOT EXISTS uads (
        uad_id TEXT PRIMARY KEY,
        factory_id TEXT NOT NULL,
        so_id TEXT NOT NULL,
        customer_id TEXT NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (so_id) REFERENCES sales_orders (so_id),
        FOREIGN KEY (customer_id) REFERENCES customers (id)
      );

      -- Billing Cycles table
      CREATE TABLE IF NOT EXISTS billing_cycles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        uad_id TEXT NOT NULL,
        factory_id TEXT NOT NULL,
        so_id TEXT NOT NULL,
        customer_id TEXT NOT NULL,
        cycle_start DATE NOT NULL,
        cycle_end DATE NOT NULL,
        cycle_type TEXT NOT NULL,
        months_fraction DECIMAL(10,6) NOT NULL,
        units DECIMAL(10,4) NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        billing_date DATE NOT NULL,
        status TEXT DEFAULT 'Draft',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (uad_id) REFERENCES uads (uad_id),
        FOREIGN KEY (so_id) REFERENCES sales_orders (so_id),
        FOREIGN KEY (customer_id) REFERENCES customers (id)
      );

      -- Invoices table
      CREATE TABLE IF NOT EXISTS invoices (
        invoice_id TEXT PRIMARY KEY,
        customer_id TEXT NOT NULL,
        factory_id TEXT NOT NULL,
        so_id TEXT NOT NULL,
        billing_date DATE NOT NULL,
        status TEXT DEFAULT 'Pending Push',
        total_units_raw DECIMAL(10,4) NOT NULL,
        total_amount_raw DECIMAL(10,2) NOT NULL,
        total_units_trunc2 DECIMAL(10,2) NOT NULL,
        total_amount_trunc2 DECIMAL(10,2) NOT NULL,
        books_invoice_id TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers (id),
        FOREIGN KEY (so_id) REFERENCES sales_orders (so_id)
      );

      -- Invoice Line Items table
      CREATE TABLE IF NOT EXISTS invoice_line_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id TEXT NOT NULL,
        uad_id TEXT NOT NULL,
        period TEXT NOT NULL,
        units_raw DECIMAL(10,4) NOT NULL,
        amount_raw DECIMAL(10,2) NOT NULL,
        units_trunc2 DECIMAL(10,2) NOT NULL,
        amount_trunc2 DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (invoice_id) REFERENCES invoices (invoice_id),
        FOREIGN KEY (uad_id) REFERENCES uads (uad_id)
      );
    `;

    database.exec(createTables, (err) => {
      if (err) {
        console.error('Error creating tables:', err);
        reject(err);
      } else {
        console.log('✅ Database tables created successfully');
        insertSampleData().then(resolve).catch(reject);
      }
    });
  });
}

function insertSampleData() {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    
    // Check if data already exists
    database.get("SELECT COUNT(*) as count FROM customers", (err, row) => {
      if (err) {
        reject(err);
        return;
      }
      
      if (row.count > 0) {
        console.log('📊 Sample data already exists');
        resolve();
        return;
      }

      const sampleData = `
        -- Insert sample customers
        INSERT INTO customers (id, name, email) VALUES
        ('CUST-001', 'Acme Manufacturing', 'contact@acme.com'),
        ('CUST-002', 'TechCorp Solutions', 'billing@techcorp.com'),
        ('CUST-003', 'Global Industries', 'finance@global.com');

        -- Insert sample sales orders
        INSERT INTO sales_orders (so_id, customer_id, billing_day, billing_frequency, start_date, end_date, rate_per_unit_per_month, units_per_month) VALUES
        ('SO-001', 'CUST-001', 15, 'monthly', '2024-01-01', '2024-12-31', 25.00, 10),
        ('SO-002', 'CUST-002', 5, 'quarterly', '2024-02-01', '2024-12-31', 50.00, 5),
        ('SO-003', 'CUST-003', 1, 'monthly', '2024-03-01', '2025-03-31', 100.00, 3);

        -- Insert sample UADs
        INSERT INTO uads (uad_id, factory_id, so_id, customer_id, start_date, end_date) VALUES
        ('UAD-001', 'F-01', 'SO-001', 'CUST-001', '2024-01-15', '2024-12-31'),
        ('UAD-002', 'F-02', 'SO-002', 'CUST-002', '2024-02-10', '2024-12-31'),
        ('UAD-003', 'F-01', 'SO-003', 'CUST-003', '2024-03-05', '2025-03-31');
      `;

      database.exec(sampleData, (err) => {
        if (err) {
          console.error('Error inserting sample data:', err);
          reject(err);
        } else {
          console.log('📊 Sample data inserted successfully');
          resolve();
        }
      });
    });
  });
}

module.exports = {
  getDatabase,
  initializeDatabase
};


