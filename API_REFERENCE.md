# API Reference Card
## Infinite Uptime Billing Management System v4.0

**Base URL**: `http://localhost:5000/api`

---

## 🏥 Health Check
```bash
GET /api/health
```
**Response**: `{"status":"healthy","timestamp":"...","service":"Infinite Uptime Billing API v4.0"}`

---

## 👥 Customers

### Get All Customers
```bash
GET /api/customers
```

### Get Customer by ID
```bash
GET /api/customers/:id
```

### Create Customer
```bash
POST /api/customers
Content-Type: application/json

{
  "id": "CUST-004",
  "name": "New Customer",
  "email": "customer@example.com"
}
```

### Update Customer
```bash
PUT /api/customers/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "new@example.com"
}
```

### Delete Customer
```bash
DELETE /api/customers/:id
```

---

## 📄 Sales Orders

### Get All Sales Orders
```bash
GET /api/sales-orders
GET /api/sales-orders?customer_id=CUST-001
GET /api/sales-orders?status=active
```

### Get Sales Order by ID
```bash
GET /api/sales-orders/:id
```

### Create Sales Order
```bash
POST /api/sales-orders
Content-Type: application/json

{
  "so_id": "SO-004",
  "customer_id": "CUST-001",
  "billing_day": 1,
  "billing_frequency": "monthly",
  "start_date": "2024-01-01",
  "end_date": "2024-12-31",
  "rate_per_unit_per_month": 50.00,
  "units_per_month": 5
}
```

### Update Sales Order
```bash
PUT /api/sales-orders/:id
Content-Type: application/json

{
  "billing_frequency": "quarterly",
  "rate_per_unit_per_month": 75.00
}
```

**Valid Frequencies**: `monthly`, `quarterly`, `yearly`, `half-yearly`

---

## 🗄️ UADs

### Get All UADs
```bash
GET /api/uads
GET /api/uads?customer_id=CUST-001
GET /api/uads?so_id=SO-001
GET /api/uads?status=active
```

### Get UAD by ID
```bash
GET /api/uads/:id
```

### Create UAD
```bash
POST /api/uads
Content-Type: application/json

{
  "uad_id": "UAD-004",
  "factory_id": "F-02",
  "so_id": "SO-001",
  "customer_id": "CUST-001",
  "start_date": "2024-06-01",
  "end_date": "2024-12-31"
}
```

### Update UAD
```bash
PUT /api/uads/:id
Content-Type: application/json

{
  "start_date": "2024-07-01",
  "end_date": "2024-12-31"
}
```

### Delete UAD
```bash
DELETE /api/uads/:id
```

---

## 🔄 Billing Cycles

### Get All Cycles
```bash
GET /api/cycles
GET /api/cycles?uad_id=UAD-001
GET /api/cycles?status=Draft
GET /api/cycles?customer_id=CUST-001
```

### Get Cycles by UAD
```bash
GET /api/cycles/uad/:uad_id
```

### Generate Cycles
```bash
POST /api/cycles/generate
Content-Type: application/json

{
  "uad_id": "UAD-001"
}
```

### Update Cycle Status
```bash
PUT /api/cycles/:id/status
Content-Type: application/json

{
  "status": "Pushed"
}
```

**Valid Statuses**: `Draft`, `Pushed`, `Inactive`

---

## 🧾 Invoices

### Get All Invoices
```bash
GET /api/invoices
GET /api/invoices?customer_id=CUST-001
GET /api/invoices?status=Pending Push
GET /api/invoices?factory_id=F-01
```

### Get Invoice by ID
```bash
GET /api/invoices/:id
```

### Generate Invoices
```bash
POST /api/invoices/generate
POST /api/invoices/generate?customer_id=CUST-001
POST /api/invoices/generate?factory_id=F-01
```

### Update Invoice Status
```bash
PUT /api/invoices/:id/status
Content-Type: application/json

{
  "status": "Pushed",
  "books_invoice_id": "INV-12345"
}
```

**Valid Statuses**: `Pending Push`, `Pushed`, `Cancelled`

---

## 📉 Churn Management

### Process Churn
```bash
POST /api/churn/process
Content-Type: application/json

{
  "uad_id": "UAD-001",
  "churn_date": "2024-06-15"
}
```

### Simulate Churn
```bash
GET /api/churn/simulate/:uad_id?churn_date=2024-06-15
```

---

## 📊 Response Examples

### Customer Response
```json
{
  "id": "CUST-001",
  "name": "Acme Manufacturing",
  "email": "contact@acme.com",
  "created_at": "2024-01-01T00:00:00.000Z",
  "sales_orders_count": 1,
  "uads_count": 1
}
```

### Cycle Response
```json
{
  "id": 1,
  "uad_id": "UAD-001",
  "factory_id": "F-01",
  "so_id": "SO-001",
  "customer_id": "CUST-001",
  "cycle_start": "2024-01-15",
  "cycle_end": "2024-02-14",
  "cycle_type": "Prorated",
  "months_fraction": 0.9677,
  "units": 9.677,
  "amount": 241.93,
  "billing_date": "2024-02-15",
  "status": "Draft",
  "customer_name": "Acme Manufacturing"
}
```

### Invoice Response
```json
{
  "invoice_id": "SO-001-F-01-2024-02-15",
  "customer_id": "CUST-001",
  "factory_id": "F-01",
  "so_id": "SO-001",
  "billing_date": "2024-02-15",
  "status": "Pending Push",
  "total_units_trunc2": 9.68,
  "total_amount_trunc2": 241.93,
  "books_invoice_id": null,
  "customer_name": "Acme Manufacturing",
  "line_items": [...]
}
```

---

## 🚨 Error Responses

### 400 Bad Request
```json
{
  "error": "Invalid request data",
  "status": 400
}
```

### 404 Not Found
```json
{
  "error": "Resource not found",
  "status": 404
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "status": 500
}
```

---

## 🔧 Testing Commands

### Quick API Tests
```bash
# Health check
curl http://localhost:5000/api/health

# Get customers
curl http://localhost:5000/api/customers

# Generate cycles
curl -X POST http://localhost:5000/api/cycles/generate \
  -H "Content-Type: application/json" \
  -d '{"uad_id": "UAD-001"}'

# Simulate churn
curl "http://localhost:5000/api/churn/simulate/UAD-001?churn_date=2024-06-15"

# Generate invoices
curl -X POST http://localhost:5000/api/invoices/generate
```

---

## 📝 Notes

- All dates should be in `YYYY-MM-DD` format
- Amounts are in decimal format (e.g., `25.00`)
- Status updates are case-sensitive
- UAD IDs, Customer IDs, and Sales Order IDs are required for relationships
- Churn dates must be within UAD date ranges

---

*API Reference v4.0*


