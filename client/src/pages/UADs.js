import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';
import { uadsAPI, customersAPI, salesOrdersAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

const UADs = () => {
  const [uads, setUads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUad, setEditingUad] = useState(null);
  const [formData, setFormData] = useState({
    uad_id: '',
    factory_id: '',
    so_id: '',
    customer_id: '',
    start_date: '',
    end_date: '',
  });

  useEffect(() => {
    fetchUADs();
    fetchCustomers();
    fetchSalesOrders();
  }, []);

  const fetchUADs = async () => {
    try {
      setLoading(true);
      const response = await uadsAPI.getAll();
      setUads(response.data);
    } catch (error) {
      console.error('Error fetching UADs:', error);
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

  const fetchSalesOrders = async () => {
    try {
      const response = await salesOrdersAPI.getAll();
      setSalesOrders(response.data);
    } catch (error) {
      console.error('Error fetching sales orders:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUad) {
        await uadsAPI.update(editingUad.uad_id, formData);
      } else {
        await uadsAPI.create(formData);
      }
      setShowModal(false);
      setEditingUad(null);
      setFormData({
        uad_id: '',
        factory_id: '',
        so_id: '',
        customer_id: '',
        start_date: '',
        end_date: '',
      });
      fetchUADs();
    } catch (error) {
      console.error('Error saving UAD:', error);
    }
  };

  const handleEdit = (uad) => {
    setEditingUad(uad);
    setFormData({
      uad_id: uad.uad_id,
      factory_id: uad.factory_id,
      so_id: uad.so_id,
      customer_id: uad.customer_id,
      start_date: uad.start_date,
      end_date: uad.end_date,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this UAD?')) {
      try {
        await uadsAPI.delete(id);
        fetchUADs();
      } catch (error) {
        console.error('Error deleting UAD:', error);
      }
    }
  };

  const openCreateModal = () => {
    setEditingUad(null);
    setFormData({
      uad_id: '',
      factory_id: '',
      so_id: '',
      customer_id: '',
      start_date: '',
      end_date: '',
    });
    setShowModal(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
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
          <h1 className="text-2xl font-bold text-gray-900">UADs (Usage Agreement Data)</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage Usage Agreement Data entries for billing cycles
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add UAD
          </button>
        </div>
      </div>

      {/* UADs Table */}
      <div className="card">
        <div className="overflow-hidden">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">UAD ID</th>
                <th className="table-header-cell">Factory ID</th>
                <th className="table-header-cell">Customer</th>
                <th className="table-header-cell">Sales Order</th>
                <th className="table-header-cell">Period</th>
                <th className="table-header-cell">Frequency</th>
                <th className="table-header-cell">Rate</th>
                <th className="table-header-cell">Cycles</th>
                <th className="table-header-cell">Status</th>
                <th className="table-header-cell">Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {uads.map((uad) => (
                <tr key={uad.uad_id}>
                  <td className="table-cell font-mono text-sm">{uad.uad_id}</td>
                  <td className="table-cell">{uad.factory_id}</td>
                  <td className="table-cell">{uad.customer_name}</td>
                  <td className="table-cell font-mono text-sm">{uad.so_id}</td>
                  <td className="table-cell">
                    <div className="text-sm">
                      <div>{formatDate(uad.start_date)}</div>
                      <div className="text-gray-500">to {formatDate(uad.end_date)}</div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <StatusBadge status={uad.billing_frequency}>
                      {uad.billing_frequency}
                    </StatusBadge>
                  </td>
                  <td className="table-cell font-medium">
                    ${parseFloat(uad.rate_per_unit_per_month).toFixed(2)}
                  </td>
                  <td className="table-cell">{uad.cycles_count}</td>
                  <td className="table-cell">
                    <StatusBadge status={uad.status}>
                      {uad.status}
                    </StatusBadge>
                  </td>
                  <td className="table-cell">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(uad)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(uad.uad_id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="h-4 w-4" />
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
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    {editingUad ? 'Edit UAD' : 'Add UAD'}
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="form-label">UAD ID</label>
                      <input
                        type="text"
                        value={formData.uad_id}
                        onChange={(e) => setFormData({ ...formData, uad_id: e.target.value })}
                        className="form-input"
                        required
                        disabled={editingUad}
                      />
                    </div>
                    
                    <div>
                      <label className="form-label">Factory ID</label>
                      <input
                        type="text"
                        value={formData.factory_id}
                        onChange={(e) => setFormData({ ...formData, factory_id: e.target.value })}
                        className="form-input"
                        required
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
                      <label className="form-label">Sales Order</label>
                      <select
                        value={formData.so_id}
                        onChange={(e) => setFormData({ ...formData, so_id: e.target.value })}
                        className="form-input"
                        required
                      >
                        <option value="">Select Sales Order...</option>
                        {salesOrders.map((order) => (
                          <option key={order.so_id} value={order.so_id}>
                            {order.so_id} - {order.customer_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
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
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="btn-primary sm:ml-3 sm:w-auto"
                  >
                    {editingUad ? 'Update' : 'Create'}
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

export default UADs;


