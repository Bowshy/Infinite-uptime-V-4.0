import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import SalesOrders from './pages/SalesOrders';
import UADs from './pages/UADs';
import Cycles from './pages/Cycles';
import Invoices from './pages/Invoices';
import Churn from './pages/Churn';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/sales-orders" element={<SalesOrders />} />
          <Route path="/uads" element={<UADs />} />
          <Route path="/cycles" element={<Cycles />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/churn" element={<Churn />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;


