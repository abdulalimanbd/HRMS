import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import MainLayout from '../layouts/MainLayout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Settings from '../pages/Settings';

// Employee Pages
import EmployeeList from '../pages/EmployeeList';
import EmployeeForm from '../pages/EmployeeForm';
import EmployeeView from '../pages/EmployeeView';

// Attendance Pages
import AttendanceDashboard from '../pages/AttendanceDashboard';

// Leave Pages
import LeaveManagement from '../pages/LeaveManagement';
import LeaveSettings from '../pages/LeaveSettings';

// Payroll Pages
import PayrollSettings from '../pages/PayrollSettings';
import SalaryStructure from '../pages/SalaryStructure';
import SalaryList from '../pages/SalaryList';
import PayrunGenerator from '../pages/PayrunGenerator';
import PayrunSheet from '../pages/PayrunSheet';
import SalaryAdvance from '../pages/SalaryAdvance'; // ফর্ম
import LoanList from '../pages/LoanList';        // লিস্ট
import Payslip from '../pages/Payslip';

// Reports Page (এটি নিশ্চিত করুন)
import Reports from '../pages/Reports';

import AuditLogs from '../pages/AuditLogs';

// লোডিং কম্পোনেন্ট
const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
);

// সিকিউরিটি গার্ড
const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <LoadingScreen />;
  return user ? children : <Navigate to="/login" replace />;
};

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* পাবলিক রাউট */}
        <Route path="/login" element={<Login />} />

        {/* প্রাইভেট রাউট */}
        <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
          
          <Route index element={<Dashboard />} />
          
          {/* Employee Routes */}
          <Route path="employees" element={<EmployeeList />} />
          <Route path="employees/add" element={<EmployeeForm />} />
          <Route path="employees/edit/:id" element={<EmployeeForm />} />
          <Route path="employees/view/:id" element={<EmployeeView />} />

          {/* Attendance Routes */}
          <Route path="attendance" element={<AttendanceDashboard />} />

          {/* Leave Routes */}
          <Route path="leaves" element={<LeaveManagement />} />
          <Route path="leaves/settings" element={<LeaveSettings />} />

          {/* Payroll Routes */}
          <Route path="payroll/settings" element={<PayrollSettings />} />
          <Route path="payroll/structure" element={<SalaryStructure />} />
          <Route path="payroll/list" element={<SalaryList />} />
          <Route path="payroll/generate" element={<PayrunGenerator />} />
          <Route path="payroll/sheet/:id" element={<PayrunSheet />} />
          <Route path="payroll/payslip/:id" element={<Payslip />} />
          
          {/* Loan Routes */}
          <Route path="payroll/advance" element={<SalaryAdvance />} />
          <Route path="payroll/loans" element={<LoanList />} />

          {/* Reports Route (এই লাইনটি চেক করুন) */}
          <Route path="reports" element={<Reports />} />

          {/* Settings Route */}
          <Route path="settings" element={<Settings />} />
          <Route path="audit" element={<AuditLogs />} />

        </Route>

        {/* ভুল লিংক হ্যান্ডলিং */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;