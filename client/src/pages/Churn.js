import React, { useState, useEffect } from 'react';
import { TrendingDown, Play, Eye, Calendar } from 'lucide-react';
import { churnAPI, uadsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

const Churn = () => {
  const [uads, setUads] = useState([]);
  const [selectedUad, setSelectedUad] = useState('');
  const [churnDate, setChurnDate] = useState('');
  const [simulationResult, setSimulationResult] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUADs();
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

  const handleSimulate = async () => {
    if (!selectedUad || !churnDate) {
      alert('Please select a UAD and churn date');
      return;
    }

    try {
      setProcessing(true);
      const response = await churnAPI.simulate(selectedUad, churnDate);
      setSimulationResult(response.data);
    } catch (error) {
      console.error('Error simulating churn:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleProcess = async () => {
    if (!selectedUad || !churnDate) {
      alert('Please select a UAD and churn date');
      return;
    }

    if (!window.confirm('Are you sure you want to process this churn? This will update the cycles permanently.')) {
      return;
    }

    try {
      setProcessing(true);
      await churnAPI.process({
        uad_id: selectedUad,
        churn_date: churnDate,
      });
      
      // Clear simulation result and reset form
      setSimulationResult(null);
      setSelectedUad('');
      setChurnDate('');
      
      alert('Churn processed successfully!');
    } catch (error) {
      console.error('Error processing churn:', error);
    } finally {
      setProcessing(false);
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
          <h1 className="text-2xl font-bold text-gray-900">Churn Management</h1>
          <p className="mt-1 text-sm text-gray-600">
            Handle customer churn scenarios and prorate billing cycles
          </p>
        </div>
      </div>

      {/* Churn Input Form */}
      <div className="card mb-6">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Process Churn</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="form-label">Select UAD</label>
              <select
                value={selectedUad}
                onChange={(e) => setSelectedUad(e.target.value)}
                className="form-input"
              >
                <option value="">Choose a UAD...</option>
                {uads.map((uad) => (
                  <option key={uad.uad_id} value={uad.uad_id}>
                    {uad.uad_id} - {uad.customer_name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="form-label">Churn Date</label>
              <input
                type="date"
                value={churnDate}
                onChange={(e) => setChurnDate(e.target.value)}
                className="form-input"
              />
            </div>
            
            <div className="flex items-end space-x-2">
              <button
                onClick={handleSimulate}
                disabled={processing || !selectedUad || !churnDate}
                className="btn-outline"
              >
                <Eye className="h-4 w-4 mr-2" />
                Simulate
              </button>
              <button
                onClick={handleProcess}
                disabled={processing || !selectedUad || !churnDate}
                className="btn-primary"
              >
                <Play className="h-4 w-4 mr-2" />
                Process
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Simulation Results */}
      {simulationResult && (
        <div className="card mb-6">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">Simulation Results</h3>
          </div>
          <div className="card-body">
            <div className="mb-4">
              <div className="flex items-center">
                <TrendingDown className="h-5 w-5 text-orange-500 mr-2" />
                <span className="font-medium text-gray-900">Churn Summary:</span>
              </div>
              <p className="mt-1 text-sm text-gray-600">{simulationResult.summary.note}</p>
              <StatusBadge status={simulationResult.changed ? 'changed' : 'no-change'}>
                {simulationResult.changed ? 'Changes Detected' : 'No Changes'}
              </StatusBadge>
            </div>

            <div className="overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-header-cell">Period</th>
                    <th className="table-header-cell">Type</th>
                    <th className="table-header-cell">Months</th>
                    <th className="table-header-cell">Units</th>
                    <th className="table-header-cell">Amount</th>
                    <th className="table-header-cell">Status</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {simulationResult.cycles.map((cycle, index) => (
                    <tr key={index}>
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
                        {parseFloat(cycle.months_fraction).toFixed(3)}
                      </td>
                      <td className="table-cell">
                        {parseFloat(cycle.units).toFixed(4)}
                      </td>
                      <td className="table-cell font-medium">
                        {formatCurrency(cycle.amount)}
                      </td>
                      <td className="table-cell">
                        <StatusBadge status={cycle.status}>
                          {cycle.status}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* UADs Overview */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Available UADs</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {uads.map((uad) => (
              <div key={uad.uad_id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{uad.uad_id}</h4>
                  <StatusBadge status={uad.status}>
                    {uad.status}
                  </StatusBadge>
                </div>
                <p className="text-sm text-gray-600 mb-2">{uad.customer_name}</p>
                <p className="text-sm text-gray-500">
                  <Calendar className="h-4 w-4 inline mr-1" />
                  {formatDate(uad.start_date)} - {formatDate(uad.end_date)}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Cycles: {uad.cycles_count} | 
                  Factory: {uad.factory_id}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Churn;


