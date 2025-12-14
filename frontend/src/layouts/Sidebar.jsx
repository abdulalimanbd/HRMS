import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Clock, 
  CalendarCheck, 
  Banknote, 
  Settings, 
  FileText,
  DollarSign,
  Receipt,
  CreditCard,
  ShieldAlert // এই আইকনটি মিসিং ছিল
} from 'lucide-react';

const Sidebar = () => {
  const menuItems = [
    { path: '/', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    
    // Core Modules
    { path: '/employees', name: 'Employees', icon: <Users size={20} /> },
    { path: '/attendance', name: 'Attendance', icon: <Clock size={20} /> },
    { path: '/leaves', name: 'Leave Mgmt', icon: <CalendarCheck size={20} /> },
    
    // Payroll Section
    { path: '/payroll/list', name: 'Salary Setup', icon: <Banknote size={20} /> },
    { path: '/payroll/advance', name: 'Loan & Advance', icon: <DollarSign size={20} /> },
    
    // Salary & Payslip
    { path: '/payroll/generate', name: 'Monthly Salary', icon: <CreditCard size={20} /> },
    { path: '/payroll/generate', name: 'Payslips', icon: <Receipt size={20} /> },
    
    // Audit & Settings
    { path: '/audit', name: 'Audit Logs', icon: <ShieldAlert size={20} /> },
    { path: '/reports', name: 'Reports', icon: <FileText size={20} /> },
    { path: '/settings', name: 'Settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white min-h-screen flex flex-col shadow-xl no-print">
      {/* লোগো এরিয়া */}
      <div className="h-16 flex items-center justify-center border-b border-slate-700">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-200 bg-clip-text text-transparent">
          Smart HRM
        </h1>
      </div>

      {/* মেনু আইটেম */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item, index) => (
          <NavLink
            key={index} // Unique Key
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive && item.name !== 'Payslips' // Avoid double highlight
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            {item.icon}
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* ফুটার */}
      <div className="p-4 border-t border-slate-700 text-xs text-center text-slate-500">
        v1.0.0 | Production Ready
      </div>
    </div>
  );
};

export default Sidebar;