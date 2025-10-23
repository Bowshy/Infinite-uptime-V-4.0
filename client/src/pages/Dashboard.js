import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileText, 
  Database, 
  RefreshCw, 
  Receipt, 
  TrendingUp,
  DollarSign,
  Calendar
} from 'lucide-react';
import { customersAPI, salesOrdersAPI, uadsAPI, cyclesAPI, invoicesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const StatCard = ({ title, value, icon: Icon, color = 'primary' }) => {
  const colorClasses = {
    primary: 'bg-primary-500',
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  return (
    <div className="card">
      <div className="card-body">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`p-3 rounded-md ${colorClasses[color]}`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="text-lg font-medium text-gray-900">{value}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    customers: 0,
    salesOrders: 0,
    uads: 0,
    cycles: 0,
    invoices: 0,
    totalRevenue: 0,
    pendingInvoices: 0,
    draftCycles: 0,
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        const [
          customersRes,
          salesOrdersRes,
          uadsRes,
          cyclesRes,
          invoicesRes,
          pendingInvoicesRes,
          draftCyclesRes
        ] = await Promise.all([
          customersAPI.getAll(),
          salesOrdersAPI.getAll(),
          uadsAPI.getAll(),
          cyclesAPI.getAll(),
          invoicesAPI.getAll(),
          invoicesAPI.getAll({ status: 'Pending Push' }),
          cyclesAPI.getAll({ status: 'Draft' })
        ]);

        const totalRevenue = invoicesRes.data.reduce((sum, invoice) => 
          sum + parseFloat(invoice.total_amount_trunc2 || 0), 0
        );

        setStats({
          customers: customersRes.data.length,
          salesOrders: salesOrdersRes.data.length,
          uads: uadsRes.data.length,
          cycles: cyclesRes.data.length,
          invoices: invoicesRes.data.length,
          totalRevenue: totalRevenue.toFixed(2),
          pendingInvoices: pendingInvoicesRes.data.length,
          draftCycles: draftCyclesRes.data.length,
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Overview of your billing management system
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title="Total Customers"
          value={stats.customers}
          icon={Users}
          color="primary"
        />
        <StatCard
          title="Sales Orders"
          value={stats.salesOrders}
          icon={FileText}
          color="blue"
        />
        <StatCard
          title="UADs"
          value={stats.uads}
          icon={Database}
          color="purple"
        />
        <StatCard
          title="Billing Cycles"
          value={stats.cycles}
          icon={RefreshCw}
          color="green"
        />
        <StatCard
          title="Invoices"
          value={stats.invoices}
          icon={Receipt}
          color="orange"
        />
        <StatCard
          title="Total Revenue"
          value={`$${stats.totalRevenue}`}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="Pending Invoices"
          value={stats.pendingInvoices}
          icon={Calendar}
          color="orange"
        />
        <StatCard
          title="Draft Cycles"
          value={stats.draftCycles}
          icon={TrendingUp}
          color="blue"
        />
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <h4 className="font-medium text-gray-900">Generate Cycles</h4>
              <p className="text-sm text-gray-600 mt-1">
                Create billing cycles for UADs
              </p>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <h4 className="font-medium text-gray-900">Generate Invoices</h4>
              <p className="text-sm text-gray-600 mt-1">
                Create invoices from draft cycles
              </p>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <h4 className="font-medium text-gray-900">Process Churn</h4>
              <p className="text-sm text-gray-600 mt-1">
                Handle customer churn scenarios
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="mt-8 card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">System Status</h3>
        </div>
        <div className="card-body">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">All systems operational</p>
              <p className="text-sm text-gray-600">Last updated: {new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


