# Infinite Uptime Billing Management System v4.0

A comprehensive fullstack application for managing billing cycles, customer churn, and invoice generation built around the existing billing logic.

## Features

- **Customer Management**: Create and manage customer accounts
- **Sales Orders**: Configure billing frequencies and rates
- **UAD Management**: Handle Usage Agreement Data entries
- **Billing Cycles**: Generate and manage billing cycles with different frequencies
- **Invoice Generation**: Create invoices from billing cycles
- **Churn Management**: Handle customer churn with proration logic
- **Modern UI**: Built with React and Tailwind CSS

## Technology Stack

### Backend
- **Node.js** with Express.js
- **SQLite** database
- **RESTful API** design

### Frontend
- **React 18** with modern hooks
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls

### Core Billing Logic
- **Cycle Generation**: Monthly, quarterly, yearly, half-yearly billing
- **Churn Processing**: Proration and cycle adjustment
- **Invoice Aggregation**: Combining cycles into invoices

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm run setup
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

This will start both the backend API (port 5000) and frontend (port 3000).

### Manual Setup

If you prefer to set up manually:

1. **Install backend dependencies:**
   ```bash
   npm install
   ```

2. **Install frontend dependencies:**
   ```bash
   cd client
   npm install
   cd ..
   ```

3. **Start the backend:**
   ```bash
   npm run server
   ```

4. **Start the frontend (in another terminal):**
   ```bash
   cd client
   npm start
   ```

## API Endpoints

### Customers
- `GET /api/customers` - Get all customers
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Sales Orders
- `GET /api/sales-orders` - Get all sales orders
- `POST /api/sales-orders` - Create sales order
- `PUT /api/sales-orders/:id` - Update sales order

### UADs
- `GET /api/uads` - Get all UADs
- `POST /api/uads` - Create UAD
- `PUT /api/uads/:id` - Update UAD
- `DELETE /api/uads/:id` - Delete UAD

### Billing Cycles
- `GET /api/cycles` - Get all billing cycles
- `POST /api/cycles/generate` - Generate cycles for UAD
- `PUT /api/cycles/:id/status` - Update cycle status

### Invoices
- `GET /api/invoices` - Get all invoices
- `POST /api/invoices/generate` - Generate invoices from cycles
- `PUT /api/invoices/:id/status` - Update invoice status

### Churn Management
- `POST /api/churn/process` - Process churn for UAD
- `GET /api/churn/simulate/:uad_id` - Simulate churn without updating

## Usage Examples

### 1. Creating a Complete Billing Flow

1. **Create a Customer:**
   - Navigate to Customers page
   - Click "Add Customer"
   - Fill in customer details

2. **Create a Sales Order:**
   - Go to Sales Orders page
   - Set billing frequency (monthly, quarterly, etc.)
   - Configure rates and billing day

3. **Create UAD:**
   - Navigate to UADs page
   - Link to customer and sales order
   - Set start and end dates

4. **Generate Billing Cycles:**
   - Go to Billing Cycles page
   - Click "Generate" for your UAD
   - Review generated cycles

5. **Generate Invoices:**
   - Navigate to Invoices page
   - Click "Generate Invoices"
   - Review and push invoices

### 2. Handling Churn

1. **Navigate to Churn Management page**
2. **Select a UAD and churn date**
3. **Click "Simulate" to preview changes**
4. **Click "Process" to apply churn**

## Database Schema

The application uses SQLite with the following main tables:

- **customers**: Customer information
- **sales_orders**: Billing configuration
- **uads**: Usage Agreement Data
- **billing_cycles**: Generated billing cycles
- **invoices**: Generated invoices
- **invoice_line_items**: Invoice details

## Development

### Project Structure
```
├── poc/                    # Original billing logic
│   ├── lib/               # Core billing modules
│   └── scripts/           # Demo scripts
├── server/                # Backend API
│   ├── routes/            # API routes
│   └── database.js        # Database setup
├── client/                # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   └── services/      # API services
└── package.json           # Dependencies
```

### Key Features

#### Billing Cycle Generation
- Supports monthly, quarterly, yearly, and half-yearly frequencies
- Automatic proration for partial periods
- Flexible billing day configuration

#### Churn Management
- Intelligent cycle adjustment
- Proration based on churn date
- Handles pushed vs draft cycles differently

#### Invoice Aggregation
- Combines cycles by customer, factory, and billing date
- Supports supplemental invoices for pushed cycles
- Truncated amounts for financial precision

## Production Deployment

For production deployment:

1. **Build the frontend:**
   ```bash
   npm run build
   ```

2. **Set environment variables:**
   ```bash
   NODE_ENV=production
   PORT=5000
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

The application will serve the built React app from the Express server.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.


