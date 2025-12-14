import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import client from '../api/client';
import { Users, Clock, Calendar, DollarSign, Activity } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    pendingLeaves: 0,
    totalExpense: 0,
    recentActivity: []
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await client.get('/dashboard/stats');
      setStats(res.data);
    } catch (error) {
      console.error('Failed to load stats');
    }
  };

  // কার্ড কম্পোনেন্ট (ছোট করার জন্য)
  const StatCard = ({ title, value, icon, color, subText }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">{title}</h3>
        <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
        {subText && <span className={`text-xs font-bold ${color}`}>{subText}</span>}
      </div>
      <div className={`p-4 rounded-full bg-opacity-10 ${color.replace('text-', 'bg-')}`}>
        {icon}
      </div>
    </div>
  );

  return (
    <div>
      {/* হেডার সেকশন */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500">Welcome back, {user?.first_name}! Here is today's overview.</p>
      </div>

      {/* স্ট্যাটাস কার্ডস */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        <StatCard 
          title="Total Employees" 
          value={stats.totalEmployees} 
          icon={<Users size={24} className="text-blue-600" />} 
          color="text-blue-600"
          subText="Active Staff"
        />

        <StatCard 
          title="Present Today" 
          value={stats.presentToday} 
          icon={<Clock size={24} className="text-green-600" />} 
          color="text-green-600"
          subText={`${((stats.presentToday / (stats.totalEmployees || 1)) * 100).toFixed(0)}% Attendance`}
        />

        <StatCard 
          title="Pending Leaves" 
          value={stats.pendingLeaves} 
          icon={<Calendar size={24} className="text-orange-500" />} 
          color="text-orange-500"
          subText="Requires Approval"
        />

        <StatCard 
          title="Payroll Expense" 
          value={`৳ ${Number(stats.totalExpense).toLocaleString()}`} 
          icon={<DollarSign size={24} className="text-purple-600" />} 
          color="text-purple-600"
          subText="This Month"
        />
      </div>

      {/* রিসেন্ট অ্যাক্টিভিটি এবং কুইক লিংক */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* রিসেন্ট অ্যাক্টিভিটি টেবিল */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Activity size={20} className="text-gray-500"/> Recent Leave Activities
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Days</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentActivity.length === 0 ? (
                    <tr><td colSpan="3" className="p-4 text-center text-gray-400">No recent activity</td></tr>
                ) : (
                    stats.recentActivity.map((item, idx) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="p-3 font-medium">{item.first_name}</td>
                        <td className="p-3">{item.days_count} Days</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                            item.status === 'approved' ? 'bg-green-100 text-green-700' :
                            item.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* কুইক অ্যাকশন */}
        <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
            <h3 className="text-lg font-bold text-blue-800 mb-4">Quick Actions</h3>
            <div className="space-y-3">
                <button onClick={() => window.location.href='/employees/add'} className="w-full bg-white p-3 rounded-lg shadow-sm text-left font-medium text-gray-700 hover:bg-blue-600 hover:text-white transition">
                    + Add New Employee
                </button>
                <button onClick={() => window.location.href='/payroll/generate'} className="w-full bg-white p-3 rounded-lg shadow-sm text-left font-medium text-gray-700 hover:bg-blue-600 hover:text-white transition">
                    💰 Run Payroll
                </button>
                <button onClick={() => window.location.href='/attendance'} className="w-full bg-white p-3 rounded-lg shadow-sm text-left font-medium text-gray-700 hover:bg-blue-600 hover:text-white transition">
                    ⏱ Check Attendance
                </button>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;