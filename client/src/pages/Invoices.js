import React, { useState, useEffect } from 'react';
import { Receipt, Play, Eye, Filter } from 'lucide-react';
import { invoicesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    customer_id: '',
    factory_id: '',
  });

  useEffect(() => {
    fetchInvoices();
  }, [filters]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const response = await invoicesAPI.getAll(filters);
      setInvoices(response.data);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvoices = async () => {
    try {
      setGenerating(true);
      await invoicesAPI.generate(filters);
      fetchInvoices();
    } catch (error) {
      console.error('Error generating invoices:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleStatusUpdate = async (invoiceId, status, booksInvoiceId) => {
    try {
      await invoicesAPI.updateStatus(invoiceId, { 
        status, 
        books_invoice_id: booksInvoiceId 
      });
      fetchInvoices();
    } catch (error) {
      console.error('Error updating invoice status:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="sm:flex sm:items-center mb-8">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage invoices generated from billing cycles
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <button
            type="button"
            onClick={handleGenerateInvoices}
            disabled={generating}
            className="btn-primary"
          >
            <Play className="h-4 w-4 mr-2" />
            {generating ? 'Generating...' : 'Generate Invoices'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="card-body">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="form-label">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="form-input"
              >
                <option value="">All Statuses</option>
                <option value="Pending Push">Pending Push</option>
                <option value="Pushed">Pushed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            
            <div>
              <label className="form-label">Factory ID</label>
              <input
                type="text"
                value={filters.factory_id}
                onChange={(e) => setFilters({ ...filters, factory_id: e.target.value })}
                className="form-input"
                placeholder="Filter by factory..."
              />
            </div>
            
            <div className="flex items-end">
              <button
                onClick={() => setFilters({ status: '', customer_id: '', factory_id: '' })}
                className="btn-outline"
              >
                <Filter className="h-4 w-4 mr-2" />
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="card">
        <div className="overflow-hidden">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">Invoice ID</th>
                <th className="table-header-cell">Customer</th>
                <th className="table-header-cell">Factory</th>
                <th className="table-header-cell">SO ID</th>
                <th className="table-header-cell">Billing Date</th>
                <th className="table-header-cell">Total Units</th>
                <th className="table-header-cell">Total Amount</th>
                <th className="table-header-cell">Status</th>
                <th className="table-header-cell">Books Invoice</th>
                <th className="table-header-cell">Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {invoices.map((invoice) => (
                <tr key={invoice.invoice_id}>
                  <td className="table-cell font-mono text-sm">{invoice.invoice_id}</td>
                  <td className="table-cell">{invoice.customer_name}</td>
                  <td className="table-cell">{invoice.factory_id}</td>
                  <td className="table-cell font-mono text-sm">{invoice.so_id}</td>
                  <td className="table-cell">{formatDate(invoice.billing_date)}</td>
                  <td className="table-cell">
                    {parseFloat(invoice.total_units_trunc2).toFixed(2)}
                  </td>
                  <td className="table-cell font-medium">
                    {formatCurrency(invoice.total_amount_trunc2)}
                  </td>
                  <td className="table-cell">
                    <select
                      value={invoice.status}
                      onChange={(e) => handleStatusUpdate(invoice.invoice_id, e.target.value)}
                      className="form-input text-sm py-1"
                    >
                      <option value="Pending Push">Pending Push</option>
                      <option value="Pushed">Pushed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="table-cell">
                    <input
                      type="text"
                      value={invoice.books_invoice_id || ''}
                      onChange={(e) => handleStatusUpdate(invoice.invoice_id, invoice.status, e.target.value)}
                      className="form-input text-sm py-1"
                      placeholder="Books Invoice ID"
                    />
                  </td>
                  <td className="table-cell">
                    <button
                      className="text-primary-600 hover:text-primary-900"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Details Modal */}
      {invoices.length > 0 && (
        <div className="mt-8 card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">Invoice Line Items</h3>
          </div>
          <div className="card-body">
            {invoices.map((invoice) => (
              <div key={invoice.invoice_id} className="mb-6 border-b border-gray-200 pb-4">
                <h4 className="font-medium text-gray-900 mb-2">{invoice.invoice_id}</h4>
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead className="table-header">
                      <tr>
                        <th className="table-header-cell">UAD ID</th>
                        <th className="table-header-cell">Period</th>
                        <th className="table-header-cell">Units</th>
                        <th className="table-header-cell">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="table-body">
                      {invoice.line_items?.map((item, index) => (
                        <tr key={index}>
                          <td className="table-cell font-mono text-sm">{item.uad_id}</td>
                          <td className="table-cell text-sm">{item.period}</td>
                          <td className="table-cell">
                            {parseFloat(item.units_trunc2).toFixed(2)}
                          </td>
                          <td className="table-cell font-medium">
                            {formatCurrency(item.amount_trunc2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoices;


