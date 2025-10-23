import React, { useState, useEffect } from 'react';
import { Plus, Edit, Eye } from 'lucide-react';
import { salesOrdersAPI, customersAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

const SalesOrders = () => {
  const [salesOrders, setSalesOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [formData, setFormData] = useState({
    so_id: '',
    customer_id: '',
    billing_day: '',
    billing_frequency: '',
    start_date: '',
    end_date: '',
    rate_per_unit_per_month: '',
    units_per_month: '',
  });

  useEffect(() => {
    fetchSalesOrders();
    fetchCustomers();
  }, []);

  const fetchSalesOrders = async () => {
    try {
      setLoading(true);
      const response = await salesOrdersAPI.getAll();
      setSalesOrders(response.data);
    } catch (error) {
      console.error('Error fetching sales orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await customersAPI.getAll();
      setCustomers(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingOrder) {
        await salesOrdersAPI.update(editingOrder.so_id, formData);
      } else {
        await salesOrdersAPI.create(formData);
      }
      setShowModal(false);
      setEditingOrder(null);
      setFormData({
        so_id: '',
        customer_id: '',
        billing_day: '',
        billing_frequency: '',
        start_date: '',
        end_date: '',
        rate_per_unit_per_month: '',
        units_per_month: '',
      });
      fetchSalesOrders();
    } catch (error) {
      console.error('Error saving sales order:', error);
    }
  };

  const handleEdit = (order) => {
    setEditingOrder(order);
    setFormData({
      so_id: order.so_id,
      customer_id: order.customer_id,
      billing_day: order.billing_day,
      billing_frequency: order.billing_frequency,
      start_date: order.start_date,
      end_date: order.end_date,
      rate_per_unit_per_month: order.rate_per_unit_per_month,
      units_per_month: order.units_per_month,
    });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingOrder(null);
    setFormData({
      so_id: '',
      customer_id: '',
      billing_day: '',
      billing_frequency: '',
      start_date: '',
      end_date: '',
      rate_per_unit_per_month: '',
      units_per_month: '',
    });
    setShowModal(true);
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
          <h1 className="text-2xl font-bold text-gray-900">Sales Orders</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage sales orders and billing configurations
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Sales Order
          </button>
        </div>
      </div>

      {/* Sales Orders Table */}
      <div className="card">
        <div className="overflow-hidden">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">SO ID</th>
                <th className="table-header-cell">Customer</th>
                <th className="table-header-cell">Frequency</th>
                <th className="table-header-cell">Billing Day</th>
                <th className="table-header-cell">Period</th>
                <th className="table-header-cell">Rate</th>
                <th className="table-header-cell">Units/Month</th>
                <th className="table-header-cell">UADs</th>
                <th className="table-header-cell">Status</th>
                <th className="table-header-cell">Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {salesOrders.map((order) => (
                <tr key={order.so_id}>
                  <td className="table-cell font-mono text-sm">{order.so_id}</td>
                  <td className="table-cell">{order.customer_name}</td>
                  <td className="table-cell">
                    <StatusBadge status={order.billing_frequency}>
                      {order.billing_frequency}
                    </StatusBadge>
                  </td>
                  <td className="table-cell">{order.billing_day}</td>
                  <td className="table-cell">
                    <div className="text-sm">
                      <div>{formatDate(order.start_date)}</div>
                      <div className="text-gray-500">to {formatDate(order.end_date)}</div>
                    </div>
                  </td>
                  <td className="table-cell font-medium">
                    {formatCurrency(order.rate_per_unit_per_month)}
                  </td>
                  <td className="table-cell">{order.units_per_month}</td>
                  <td className="table-cell">{order.uads_count}</td>
                  <td className="table-cell">
                    <StatusBadge status={order.status}>
                      {order.status}
                    </StatusBadge>
                  </td>
                  <td className="table-cell">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(order)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowModal(false)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    {editingOrder ? 'Edit Sales Order' : 'Add Sales Order'}
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="form-label">Sales Order ID</label>
                      <input
                        type="text"
                        value={formData.so_id}
                        onChange={(e) => setFormData({ ...formData, so_id: e.target.value })}
                        className="form-input"
                        required
                        disabled={editingOrder}
                      />
                    </div>
                    
                    <div>
                      <label className="form-label">Customer</label>
                      <select
                        value={formData.customer_id}
                        onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                        className="form-input"
                        required
                      >
                        <option value="">Select Customer...</option>
                        {customers.map((customer) => (
                          <option key={customer.id} value={customer.id}>
                            {customer.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="form-label">Billing Frequency</label>
                      <select
                        value={formData.billing_frequency}
                        onChange={(e) => setFormData({ ...formData, billing_frequency: e.target.value })}
                        className="form-input"
                        required
                      >
                        <option value="">Select Frequency...</option>
                        <option value="monthly">Monthly</option>
                        <option value="quarterly">Quarterly</option>
                        <option value="yearly">Yearly</option>
                        <option value="half-yearly">Half-Yearly</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="form-label">Billing Day</label>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={formData.billing_day}
                        onChange={(e) => setFormData({ ...formData, billing_day: e.target.value })}
                        className="form-input"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="form-label">Start Date</label>
                      <input
                        type="date"
                        value={formData.start_date}
                        onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                        className="form-input"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="form-label">End Date</label>
                      <input
                        type="date"
                        value={formData.end_date}
                        onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                        className="form-input"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="form-label">Rate per Unit per Month</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.rate_per_unit_per_month}
                        onChange={(e) => setFormData({ ...formData, rate_per_unit_per_month: e.target.value })}
                        className="form-input"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="form-label">Units per Month</label>
                      <input
                        type="number"
                        value={formData.units_per_month}
                        onChange={(e) => setFormData({ ...formData, units_per_month: e.target.value })}
                        className="form-input"
                        required
                      />
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="btn-primary sm:ml-3 sm:w-auto"
                  >
                    {editingOrder ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn-outline mt-3 sm:mt-0 sm:w-auto"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesOrders;


