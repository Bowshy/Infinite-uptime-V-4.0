# Quick Start Guide
## Infinite Uptime Billing Management System v4.0

---

## 🚀 Quick Setup (2 minutes)

```bash
# 1. Install dependencies
npm run setup

# 2. Start the application
npm run dev

# 3. Open browser
# Go to: http://localhost:3000
```

---

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

---

## 📋 Essential Testing Checklist

### ✅ 5-Minute Test
1. **Dashboard**: Verify statistics display
2. **Navigation**: Click through all menu items
3. **Add Customer**: Create a new customer
4. **Generate Cycles**: Generate billing cycles for a UAD
5. **Churn Simulation**: Test churn simulation

### ✅ Complete Test (15 minutes)
- All CRUD operations for customers, sales orders, UADs
- Cycle generation and status updates
- Invoice generation and management
- Churn processing
- Responsive design testing

---

## 🔧 Common Commands

```bash
# Development
npm run dev          # Start both servers
npm run server       # Backend only
npm run client       # Frontend only

# Production
npm run build        # Build frontend
npm start           # Start production

# Testing
node poc/scripts/demo_cycles.js    # Test cycle logic
node poc/scripts/demo_churn.js     # Test churn logic
```

---

## 📊 Sample Data

The system comes with:
- **3 Customers**: Acme Manufacturing, TechCorp Solutions, Global Industries
- **3 Sales Orders**: Different billing frequencies and rates
- **3 UADs**: Ready for cycle generation

---

## 🎯 Key Features

- **Multi-frequency Billing**: Monthly, quarterly, yearly, half-yearly
- **Churn Management**: Automatic proration and cycle adjustment
- **Invoice Aggregation**: Combining cycles into invoices
- **Modern UI**: React frontend with real-time updates
- **RESTful API**: Complete backend API

---

## 🆘 Troubleshooting

### Port Issues
```bash
npx kill-port 5000  # Kill backend
npx kill-port 3000  # Kill frontend
```

### Reset Database
```bash
rm server/billing.db
npm run server
```

### Clear Dependencies
```bash
rm -rf node_modules client/node_modules
npm install && cd client && npm install
```

---

## 📚 Full Documentation

See `DOCUMENTATION.md` for complete details including:
- API documentation
- Database schema
- Core billing logic
- Deployment guides
- Troubleshooting

---

*Quick Start Guide v4.0*


