import React, { useState, useEffect } from 'react';
import { RefreshCw, Play, Eye, Filter } from 'lucide-react';
import { cyclesAPI, uadsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

const Cycles = () => {
  const [cycles, setCycles] = useState([]);
  const [uads, setUads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    customer_id: '',
    uad_id: '',
  });

  useEffect(() => {
    fetchCycles();
    fetchUADs();
  }, [filters]);

  const fetchCycles = async () => {
    try {
      setLoading(true);
      const response = await cyclesAPI.getAll(filters);
      setCycles(response.data);
    } catch (error) {
      console.error('Error fetching cycles:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUADs = async () => {
    try {
      const response = await uadsAPI.getAll();
      setUads(response.data);
    } catch (error) {
      console.error('Error fetching UADs:', error);
    }
  };

  const handleGenerateCycles = async (uadId) => {
    try {
      setGenerating(true);
      await cyclesAPI.generate({ uad_id: uadId });
      fetchCycles();
    } catch (error) {
      console.error('Error generating cycles:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleStatusUpdate = async (cycleId, newStatus) => {
    try {
      await cyclesAPI.updateStatus(cycleId, newStatus);
      fetchCycles();
    } catch (error) {
      console.error('Error updating cycle status:', error);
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
          <h1 className="text-2xl font-bold text-gray-900">Billing Cycles</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage billing cycles for your UADs
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="card-body">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="form-label">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="form-input"
              >
                <option value="">All Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Pushed">Pushed</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            
            <div>
              <label className="form-label">UAD</label>
              <select
                value={filters.uad_id}
                onChange={(e) => setFilters({ ...filters, uad_id: e.target.value })}
                className="form-input"
              >
                <option value="">All UADs</option>
                {uads.map((uad) => (
                  <option key={uad.uad_id} value={uad.uad_id}>
                    {uad.uad_id} - {uad.customer_name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex items-end">
              <button
                onClick={() => setFilters({ status: '', customer_id: '', uad_id: '' })}
                className="btn-outline"
              >
                <Filter className="h-4 w-4 mr-2" />
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cycles Table */}
      <div className="card">
        <div className="overflow-hidden">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">UAD ID</th>
                <th className="table-header-cell">Customer</th>
                <th className="table-header-cell">Period</th>
                <th className="table-header-cell">Type</th>
                <th className="table-header-cell">Units</th>
                <th className="table-header-cell">Amount</th>
                <th className="table-header-cell">Billing Date</th>
                <th className="table-header-cell">Status</th>
                <th className="table-header-cell">Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {cycles.map((cycle) => (
                <tr key={cycle.id}>
                  <td className="table-cell font-mono text-sm">{cycle.uad_id}</td>
                  <td className="table-cell">{cycle.customer_name}</td>
                  <td className="table-cell">
                    <div className="text-sm">
                      <div>{formatDate(cycle.cycle_start)}</div>
                      <div className="text-gray-500">to {formatDate(cycle.cycle_end)}</div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <StatusBadge status={cycle.cycle_type}>
                      {cycle.cycle_type}
                    </StatusBadge>
                  </td>
                  <td className="table-cell">
                    <div className="text-sm">
                      <div>{parseFloat(cycle.units).toFixed(4)}</div>
                      <div className="text-gray-500">
                        ({parseFloat(cycle.months_fraction).toFixed(3)} months)
                      </div>
                    </div>
                  </td>
                  <td className="table-cell font-medium">
                    {formatCurrency(cycle.amount)}
                  </td>
                  <td className="table-cell">
                    {formatDate(cycle.billing_date)}
                  </td>
                  <td className="table-cell">
                    <select
                      value={cycle.status}
                      onChange={(e) => handleStatusUpdate(cycle.id, e.target.value)}
                      className="form-input text-sm py-1"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Pushed">Pushed</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </td>
                  <td className="table-cell">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleGenerateCycles(cycle.uad_id)}
                        disabled={generating}
                        className="text-primary-600 hover:text-primary-900 disabled:opacity-50"
                        title="Generate Cycles for UAD"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generate Cycles Section */}
      <div className="mt-8 card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Generate Cycles for UADs</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {uads.map((uad) => (
              <div key={uad.uad_id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">{uad.uad_id}</h4>
                    <p className="text-sm text-gray-600">{uad.customer_name}</p>
                    <p className="text-sm text-gray-500">
                      {formatDate(uad.start_date)} - {formatDate(uad.end_date)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleGenerateCycles(uad.uad_id)}
                    disabled={generating}
                    className="btn-primary"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Generate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cycles;


