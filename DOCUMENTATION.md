# Infinite Uptime Billing Management System v4.0
## Complete Documentation

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Installation & Setup](#installation--setup)
4. [API Documentation](#api-documentation)
5. [Frontend Components](#frontend-components)
6. [Database Schema](#database-schema)
7. [Core Billing Logic](#core-billing-logic)
8. [Usage Examples](#usage-examples)
9. [Testing Guide](#testing-guide)
10. [Deployment](#deployment)
11. [Troubleshooting](#troubleshooting)
12. [Contributing](#contributing)

---

## 🎯 Overview

The Infinite Uptime Billing Management System is a comprehensive fullstack application designed to manage billing cycles, customer churn, and invoice generation for subscription-based services. The system handles complex billing scenarios including proration, multiple billing frequencies, and churn management.

### Key Features
- **Multi-frequency Billing**: Monthly, quarterly, yearly, half-yearly cycles
- **Intelligent Churn Management**: Automatic proration and cycle adjustment
- **Invoice Aggregation**: Combining cycles into comprehensive invoices
- **Modern Web Interface**: React-based frontend with real-time updates
- **RESTful API**: Complete backend API for all operations
- **SQLite Database**: Lightweight, file-based data storage

### Technology Stack
- **Backend**: Node.js, Express.js, SQLite3
- **Frontend**: React 18, Tailwind CSS, React Router
- **Database**: SQLite with comprehensive schema
- **Development**: Nodemon, Concurrently, ESLint

---

## 🏗️ Architecture

### System Architecture Diagram
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │  Express.js API │    │  SQLite Database│
│   (Port 3000)   │◄──►│   (Port 5000)   │◄──►│   (File-based)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Tailwind CSS  │    │  Billing Logic  │    │   Data Tables   │
│   UI Components │    │   (poc/lib/)    │    │   (6 tables)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Directory Structure
```
├── poc/                          # Original billing logic
│   ├── lib/                      # Core billing modules
│   │   ├── aggregation.js        # Invoice aggregation logic
│   │   ├── churn.js             # Churn management logic
│   │   ├── cycleEngine.js       # Billing cycle generation
│   │   ├── date.js              # Date utilities
│   │   └── util.js              # General utilities
│   └── scripts/                 # Demo scripts
├── server/                       # Backend API
│   ├── routes/                  # API route handlers
│   │   ├── customers.js         # Customer management
│   │   ├── salesOrders.js       # Sales order management
│   │   ├── uads.js              # UAD management
│   │   ├── cycles.js            # Billing cycle management
│   │   ├── invoices.js          # Invoice management
│   │   ├── churn.js             # Churn processing
│   │   └── index.js             # Route aggregation
│   ├── database.js              # Database setup and configuration
│   └── index.js                 # Main server file
├── client/                       # React frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── Layout.js        # Main layout component
│   │   │   ├── StatusBadge.js   # Status indicator component
│   │   │   └── LoadingSpinner.js# Loading indicator
│   │   ├── pages/               # Page components
│   │   │   ├── Dashboard.js     # Main dashboard
│   │   │   ├── Customers.js     # Customer management
│   │   │   ├── SalesOrders.js   # Sales order management
│   │   │   ├── UADs.js          # UAD management
│   │   │   ├── Cycles.js        # Billing cycle management
│   │   │   ├── Invoices.js      # Invoice management
│   │   │   └── Churn.js         # Churn management
│   │   ├── services/            # API service layer
│   │   │   └── api.js           # API client configuration
│   │   ├── App.js               # Main app component
│   │   ├── index.js             # App entry point
│   │   └── index.css            # Global styles
│   ├── public/                  # Static assets
│   └── package.json             # Frontend dependencies
├── package.json                 # Backend dependencies and scripts
└── README.md                    # Quick start guide
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Git (for version control)

### Quick Installation
```bash
# Clone or download the project
cd "infinite-uptime-v4.0"

# Install all dependencies (backend + frontend)
npm run setup

# Start development servers
npm run dev
```

### Manual Installation
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..

# Start backend server
npm run server

# Start frontend server (in another terminal)
cd client
npm start
```

### Environment Configuration
Create a `.env` file in the root directory:
```env
NODE_ENV=development
PORT=5000
REACT_APP_API_URL=http://localhost:5000/api
```

### Available Scripts
```bash
# Development
npm run dev          # Start both backend and frontend
npm run server       # Start backend only
npm run client       # Start frontend only

# Production
npm run build        # Build frontend for production
npm start           # Start production server

# Setup
npm run setup       # Install all dependencies
```

---

## 🔌 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
Currently no authentication is implemented. All endpoints are publicly accessible.

### Response Format
All API responses follow this format:
```json
{
  "data": {...},
  "message": "Success message",
  "error": "Error message (if applicable)"
}
```

### Error Handling
```json
{
  "error": "Error description",
  "status": 400
}
```

---

## 👥 Customers API

### GET /api/customers
Get all customers with statistics.

**Response:**
```json
[
  {
    "id": "CUST-001",
    "name": "Acme Manufacturing",
    "email": "contact@acme.com",
    "created_at": "2024-01-01T00:00:00.000Z",
    "sales_orders_count": 1,
    "uads_count": 1
  }
]
```

### GET /api/customers/:id
Get customer by ID.

### POST /api/customers
Create new customer.

**Request Body:**
```json
{
  "id": "CUST-004",
  "name": "New Customer",
  "email": "customer@example.com"
}
```

### PUT /api/customers/:id
Update customer.

### DELETE /api/customers/:id
Delete customer.

---

## 📄 Sales Orders API

### GET /api/sales-orders
Get all sales orders with customer information.

**Query Parameters:**
- `customer_id`: Filter by customer
- `status`: Filter by status

**Response:**
```json
[
  {
    "so_id": "SO-001",
    "customer_id": "CUST-001",
    "billing_day": 15,
    "billing_frequency": "monthly",
    "start_date": "2024-01-01",
    "end_date": "2024-12-31",
    "rate_per_unit_per_month": 25.00,
    "units_per_month": 10,
    "status": "active",
    "customer_name": "Acme Manufacturing",
    "uads_count": 1
  }
]
```

### POST /api/sales-orders
Create new sales order.

**Request Body:**
```json
{
  "so_id": "SO-004",
  "customer_id": "CUST-001",
  "billing_day": 1,
  "billing_frequency": "quarterly",
  "start_date": "2024-01-01",
  "end_date": "2024-12-31",
  "rate_per_unit_per_month": 50.00,
  "units_per_month": 5
}
```

### Valid Billing Frequencies
- `monthly`
- `quarterly`
- `yearly`
- `half-yearly`

---

## 🗄️ UADs API

### GET /api/uads
Get all UADs with customer and sales order information.

**Query Parameters:**
- `customer_id`: Filter by customer
- `so_id`: Filter by sales order
- `status`: Filter by status

**Response:**
```json
[
  {
    "uad_id": "UAD-001",
    "factory_id": "F-01",
    "so_id": "SO-001",
    "customer_id": "CUST-001",
    "start_date": "2024-01-15",
    "end_date": "2024-12-31",
    "status": "active",
    "customer_name": "Acme Manufacturing",
    "billing_frequency": "monthly",
    "billing_day": 15,
    "rate_per_unit_per_month": 25.00,
    "units_per_month": 10,
    "cycles_count": 12
  }
]
```

### POST /api/uads
Create new UAD.

**Request Body:**
```json
{
  "uad_id": "UAD-004",
  "factory_id": "F-02",
  "so_id": "SO-001",
  "customer_id": "CUST-001",
  "start_date": "2024-06-01",
  "end_date": "2024-12-31"
}
```

---

## 🔄 Billing Cycles API

### GET /api/cycles
Get all billing cycles.

**Query Parameters:**
- `uad_id`: Filter by UAD
- `status`: Filter by status (Draft, Pushed, Inactive)
- `customer_id`: Filter by customer

**Response:**
```json
[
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
]
```

### POST /api/cycles/generate
Generate billing cycles for a UAD.

**Request Body:**
```json
{
  "uad_id": "UAD-001"
}
```

**Response:**
```json
{
  "message": "Generated 12 billing cycles",
  "cycles": 12
}
```

### PUT /api/cycles/:id/status
Update cycle status.

**Request Body:**
```json
{
  "status": "Pushed"
}
```

### Valid Cycle Statuses
- `Draft`: Newly generated, editable
- `Pushed`: Sent to billing system, immutable
- `Inactive`: Cancelled or superseded

---

## 🧾 Invoices API

### GET /api/invoices
Get all invoices with line items.

**Query Parameters:**
- `customer_id`: Filter by customer
- `status`: Filter by status
- `factory_id`: Filter by factory

**Response:**
```json
[
  {
    "invoice_id": "SO-001-F-01-2024-02-15",
    "customer_id": "CUST-001",
    "factory_id": "F-01",
    "so_id": "SO-001",
    "billing_date": "2024-02-15",
    "status": "Pending Push",
    "total_units_raw": 9.677,
    "total_amount_raw": 241.93,
    "total_units_trunc2": 9.68,
    "total_amount_trunc2": 241.93,
    "books_invoice_id": null,
    "customer_name": "Acme Manufacturing",
    "line_items": [
      {
        "id": 1,
        "uad_id": "UAD-001",
        "period": "2024-01-15 to 2024-02-14",
        "units_raw": 9.677,
        "amount_raw": 241.93,
        "units_trunc2": 9.68,
        "amount_trunc2": 241.93
      }
    ]
  }
]
```

### POST /api/invoices/generate
Generate invoices from draft cycles.

**Query Parameters:**
- `customer_id`: Filter cycles by customer
- `factory_id`: Filter cycles by factory
- `billing_date`: Filter cycles by billing date

**Response:**
```json
{
  "message": "Generated 12 invoices",
  "invoices": 12
}
```

### PUT /api/invoices/:id/status
Update invoice status.

**Request Body:**
```json
{
  "status": "Pushed",
  "books_invoice_id": "INV-12345"
}
```

### Valid Invoice Statuses
- `Pending Push`: Ready to send to billing system
- `Pushed`: Sent to billing system
- `Cancelled`: Cancelled invoice

---

## 📉 Churn Management API

### POST /api/churn/process
Process churn for a UAD.

**Request Body:**
```json
{
  "uad_id": "UAD-001",
  "churn_date": "2024-06-15"
}
```

**Response:**
```json
{
  "message": "Churn processed successfully",
  "summary": {
    "changed": true,
    "note": "Draft cycle prorated to churn date. Future cycles inactive."
  },
  "cycles": 12,
  "changed": true
}
```

### GET /api/churn/simulate/:uad_id
Simulate churn without updating database.

**Query Parameters:**
- `churn_date`: Date to simulate churn

**Response:**
```json
{
  "message": "Churn simulation completed",
  "summary": {
    "changed": true,
    "note": "Draft cycle prorated to churn date. Future cycles inactive."
  },
  "cycles": [
    {
      "id": 1,
      "uad_id": "UAD-001",
      "cycle_start": "2024-01-15",
      "cycle_end": "2024-06-15",
      "cycle_type": "Prorated",
      "months_fraction": 4.9677,
      "units": 49.677,
      "amount": 1241.93,
      "status": "Draft"
    }
  ],
  "changed": true
}
```

---

## 🎨 Frontend Components

### Layout Component
The main layout component provides:
- Responsive sidebar navigation
- Mobile-friendly hamburger menu
- Active page highlighting
- Consistent styling across pages

### Status Badge Component
Displays status indicators with appropriate colors:
- `Draft`: Yellow badge
- `Pushed`: Green badge
- `Inactive`: Gray badge
- `Pending Push`: Blue badge
- `Active`: Green badge
- `Cancelled`: Red badge

### Loading Spinner Component
Provides loading indicators with different sizes:
- `sm`: Small (16x16px)
- `md`: Medium (24x24px) - default
- `lg`: Large (32x32px)
- `xl`: Extra large (48x48px)

### Page Components

#### Dashboard
- System statistics overview
- Quick action cards
- Real-time data updates

#### Customers
- Customer list with search/filter
- Add/edit customer forms
- Customer statistics

#### Sales Orders
- Sales order management
- Billing configuration
- Frequency and rate settings

#### UADs
- UAD management interface
- Customer and sales order linking
- Date range configuration

#### Billing Cycles
- Cycle generation interface
- Status management
- Filtering and search

#### Invoices
- Invoice generation and management
- Status updates
- Line item details

#### Churn Management
- Churn simulation interface
- Date selection
- Process confirmation

---

## 🗃️ Database Schema

### Tables Overview
1. **customers** - Customer information
2. **sales_orders** - Billing configuration
3. **uads** - Usage Agreement Data
4. **billing_cycles** - Generated billing cycles
5. **invoices** - Generated invoices
6. **invoice_line_items** - Invoice details

### Detailed Schema

#### customers
```sql
CREATE TABLE customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### sales_orders
```sql
CREATE TABLE sales_orders (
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
```

#### uads
```sql
CREATE TABLE uads (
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
```

#### billing_cycles
```sql
CREATE TABLE billing_cycles (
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
```

#### invoices
```sql
CREATE TABLE invoices (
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
```

#### invoice_line_items
```sql
CREATE TABLE invoice_line_items (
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
```

---

## ⚙️ Core Billing Logic

### Billing Cycle Generation

The system generates billing cycles based on the following logic:

#### Frequency Types
1. **Monthly**: Cycles align with billing day of each month
2. **Quarterly**: Cycles align with calendar quarters (Q1, Q2, Q3, Q4)
3. **Yearly**: Cycles align with annual billing day
4. **Half-yearly**: Cycles align with 6-month periods

#### Cycle Types
- **Full**: Complete period cycle (e.g., full month, quarter, year)
- **Prorated**: Partial period cycle (e.g., mid-month start/end)

#### Calculation Logic
```javascript
// Fractional months calculation
const months_fraction = calculateFractionalMonths(cycle_start, cycle_end);
const units = months_fraction * units_per_month;
const amount = units * rate_per_unit_per_month;
```

### Churn Management

#### Churn Processing Logic
1. **Identify Affected Cycle**: Find the active cycle covering the churn date
2. **Handle Pushed Cycles**: If cycle is already pushed, mark future cycles as inactive
3. **Prorate Draft Cycle**: Adjust the current draft cycle end date to churn date
4. **Recalculate Amounts**: Recompute units and amount based on prorated period
5. **Mark Future Inactive**: Set all future cycles to inactive status

#### Churn Scenarios
- **Draft Cycle Churn**: Prorate current cycle, deactivate future cycles
- **Pushed Cycle Churn**: No changes to pushed cycle, deactivate future cycles
- **No Active Cycle**: No changes made, return appropriate message

### Invoice Aggregation

#### Aggregation Logic
1. **Group by Key**: Customer ID + Factory ID + Billing Date
2. **Sum Calculations**: Total units and amounts across all cycles
3. **Truncation**: Apply financial truncation (2 decimal places)
4. **Line Items**: Create detailed line items for each cycle

#### Invoice States
- **Pending Push**: Ready for billing system
- **Pushed**: Sent to billing system with books invoice ID
- **Cancelled**: Cancelled invoice

---

## 💡 Usage Examples

### Complete Billing Workflow

#### 1. Create Customer
```bash
curl -X POST http://localhost:5000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "id": "CUST-004",
    "name": "New Customer",
    "email": "customer@example.com"
  }'
```

#### 2. Create Sales Order
```bash
curl -X POST http://localhost:5000/api/sales-orders \
  -H "Content-Type: application/json" \
  -d '{
    "so_id": "SO-004",
    "customer_id": "CUST-004",
    "billing_day": 1,
    "billing_frequency": "monthly",
    "start_date": "2024-01-01",
    "end_date": "2024-12-31",
    "rate_per_unit_per_month": 100.00,
    "units_per_month": 5
  }'
```

#### 3. Create UAD
```bash
curl -X POST http://localhost:5000/api/uads \
  -H "Content-Type: application/json" \
  -d '{
    "uad_id": "UAD-004",
    "factory_id": "F-02",
    "so_id": "SO-004",
    "customer_id": "CUST-004",
    "start_date": "2024-03-01",
    "end_date": "2024-12-31"
  }'
```

#### 4. Generate Billing Cycles
```bash
curl -X POST http://localhost:5000/api/cycles/generate \
  -H "Content-Type: application/json" \
  -d '{"uad_id": "UAD-004"}'
```

#### 5. Generate Invoices
```bash
curl -X POST http://localhost:5000/api/invoices/generate
```

#### 6. Process Churn
```bash
curl -X POST http://localhost:5000/api/churn/process \
  -H "Content-Type: application/json" \
  -d '{
    "uad_id": "UAD-004",
    "churn_date": "2024-08-15"
  }'
```

### Frontend Usage

#### Dashboard
Access the main dashboard at `http://localhost:3000` to see:
- System statistics
- Quick action cards
- Real-time updates

#### Customer Management
1. Navigate to Customers page
2. Click "Add Customer"
3. Fill in customer details
4. Submit form
5. Verify customer appears in list

#### Cycle Generation
1. Navigate to Billing Cycles page
2. Scroll to "Generate Cycles for UADs" section
3. Click "Generate" for desired UAD
4. Verify cycles appear in table

#### Churn Management
1. Navigate to Churn Management page
2. Select UAD from dropdown
3. Choose churn date
4. Click "Simulate" to preview changes
5. Click "Process" to apply churn

---

## 🧪 Testing Guide

### API Testing

#### Health Check
```bash
curl http://localhost:5000/api/health
```

#### Test Data Retrieval
```bash
# Get all customers
curl http://localhost:5000/api/customers

# Get all sales orders
curl http://localhost:5000/api/sales-orders

# Get all UADs
curl http://localhost:5000/api/uads

# Get all cycles
curl http://localhost:5000/api/cycles

# Get all invoices
curl http://localhost:5000/api/invoices
```

#### Test Cycle Generation
```bash
curl -X POST http://localhost:5000/api/cycles/generate \
  -H "Content-Type: application/json" \
  -d '{"uad_id": "UAD-001"}'
```

#### Test Churn Simulation
```bash
curl "http://localhost:5000/api/churn/simulate/UAD-001?churn_date=2024-06-15"
```

### Frontend Testing

#### Essential Tests
1. **Dashboard Load**: Verify dashboard loads with statistics
2. **Navigation**: Test all sidebar navigation links
3. **Customer CRUD**: Create, read, update, delete customers
4. **Cycle Generation**: Generate billing cycles for UADs
5. **Churn Simulation**: Test churn simulation and processing

#### Complete Testing Checklist
1. ✅ Dashboard loads with correct statistics
2. ✅ All navigation links work
3. ✅ Customer management (CRUD operations)
4. ✅ Sales order management
5. ✅ UAD management
6. ✅ Billing cycle generation
7. ✅ Invoice generation
8. ✅ Churn simulation and processing
9. ✅ Status updates work correctly
10. ✅ Responsive design works on mobile

### Original Logic Testing

#### Test Demo Scripts
```bash
# Test cycle generation logic
node poc/scripts/demo_cycles.js

# Test churn logic
node poc/scripts/demo_churn.js

# Test aggregation logic
node poc/scripts/demo_aggregation.js
```

---

## 🚀 Deployment

### Development Deployment
```bash
# Start development servers
npm run dev
```

### Production Deployment

#### 1. Build Frontend
```bash
npm run build
```

#### 2. Set Environment Variables
```bash
NODE_ENV=production
PORT=5000
```

#### 3. Start Production Server
```bash
npm start
```

#### 4. Serve with PM2 (Optional)
```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start server/index.js --name "billing-api"

# Save PM2 configuration
pm2 save
pm2 startup
```

### Docker Deployment (Optional)

#### Dockerfile
```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN cd client && npm install && npm run build

EXPOSE 5000

CMD ["npm", "start"]
```

#### Docker Compose
```yaml
version: '3.8'
services:
  billing-app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
    volumes:
      - ./server/billing.db:/app/server/billing.db
```

---

## 🔧 Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Kill process on port 5000
npx kill-port 5000

# Kill process on port 3000
npx kill-port 3000
```

#### 2. Database Issues
```bash
# Delete database file to reset
rm server/billing.db

# Restart server to recreate database
npm run server
```

#### 3. Frontend Build Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules client/node_modules
npm install
cd client && npm install
```

#### 4. API Connection Issues
- Verify backend server is running on port 5000
- Check CORS configuration
- Verify API endpoints are accessible

#### 5. Frontend Issues
- Check browser console for JavaScript errors
- Verify all dependencies are installed
- Check network tab for failed API calls

### Debug Mode

#### Enable Debug Logging
```javascript
// In server/index.js
process.env.DEBUG = 'billing:*';
```

#### Check Logs
```bash
# View server logs
npm run server

# View frontend logs
cd client && npm start
```

### Performance Issues

#### Database Optimization
- Add indexes for frequently queried columns
- Use connection pooling for high traffic
- Consider database migration for production

#### Frontend Optimization
- Enable code splitting
- Use lazy loading for routes
- Optimize bundle size

---

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Clone your fork
3. Install dependencies: `npm run setup`
4. Create a feature branch
5. Make your changes
6. Test thoroughly
7. Submit a pull request

### Code Style
- Follow ESLint configuration
- Use consistent naming conventions
- Add comments for complex logic
- Write tests for new features

### Pull Request Process
1. Ensure all tests pass
2. Update documentation if needed
3. Provide clear description of changes
4. Request review from maintainers

---

## 📞 Support

### Getting Help
1. Check this documentation first
2. Review the troubleshooting section
3. Check GitHub issues for similar problems
4. Create a new issue with detailed information

### Issue Reporting
When reporting issues, please include:
- Operating system and version
- Node.js version
- Steps to reproduce
- Expected vs actual behavior
- Error messages and logs

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🏆 Acknowledgments

- Built with Node.js, Express.js, and React
- Uses Tailwind CSS for styling
- SQLite for data storage
- Original billing logic from poc/lib modules

---

*Last updated: October 2024*
*Version: 4.0.0*


