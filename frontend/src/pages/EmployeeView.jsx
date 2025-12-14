import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import PrintHeader from '../components/common/PrintHeader';
import { Printer, ArrowLeft, Edit, User, Banknote, Clock, FileText, CalendarCheck } from 'lucide-react';

const EmployeeView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [employee, setEmployee] = useState(null);
  
  // History & Balance States
  const [history, setHistory] = useState({ 
      loans: [], 
      overtimeLogs: [], 
      ledger: [], 
      otPaymentHistory: [] 
  });
  const [leaveBalance, setLeaveBalance] = useState([]); // New State
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [empRes, histRes, leaveRes] = await Promise.all([
        client.get(`/employees/${id}`),
        client.get(`/employees/${id}/history`),
        client.get(`/leaves/balance/${id}`) // ব্যালেন্স আনছি
      ]);
      setEmployee(empRes.data);
      setHistory(histRes.data);
      setLeaveBalance(leaveRes.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handlePrint = () => window.print();

  if (loading) return <div className="text-center mt-20">Loading Profile...</div>;
  if (!employee) return <div className="text-center mt-20 text-red-500">Employee not found!</div>;

  return (
    <div className="max-w-5xl mx-auto">
      
      <div className="flex justify-between items-center mb-6 no-print">
        <button onClick={() => navigate('/employees')} className="flex items-center text-gray-600 hover:text-blue-600">
          <ArrowLeft size={18} className="mr-1" /> Back
        </button>
        <div className="flex gap-2">
          <button onClick={() => navigate(`/employees/edit/${id}`)} className="flex items-center px-4 py-2 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200">
            <Edit size={18} className="mr-2" /> Edit Info
          </button>
          <button onClick={handlePrint} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            <Printer size={18} className="mr-2" /> Print
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden print:shadow-none print:border-0">
        
        <div className="hidden print:block p-8 pb-0"><PrintHeader title="Employee Profile Record" /></div>

        <div className="p-8 bg-gradient-to-r from-slate-800 to-slate-900 text-white flex flex-col md:flex-row items-center gap-6 print:bg-none print:text-black print:p-0 print:border-b print:mb-4">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-white border-2 border-white/50 print:bg-gray-200 print:text-black">
                <span className="text-3xl font-bold">{employee.first_name[0]}</span>
            </div>
            <div className="text-center md:text-left flex-1">
                <h2 className="text-3xl font-bold">{employee.first_name} {employee.last_name}</h2>
                <p className="opacity-80 mt-1 text-lg">{employee.designation} • {employee.department}</p>
                <div className="flex flex-wrap gap-4 mt-3 justify-center md:justify-start text-sm opacity-70">
                    <span>ID: {employee.employee_id}</span>
                    <span>•</span>
                    <span>Joined: {new Date(employee.joining_date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{employee.phone}</span>
                </div>
            </div>
        </div>

        {/* TABS Navigation */}
        <div className="flex border-b bg-gray-50 no-print overflow-x-auto">
            <button onClick={() => setActiveTab('overview')} className={`flex items-center px-6 py-4 font-medium whitespace-nowrap transition ${activeTab === 'overview' ? 'border-b-2 border-blue-600 text-blue-600 bg-white' : 'text-gray-500'}`}>
                <User size={18} className="mr-2"/> Overview
            </button>
            
            {/* NEW TAB: LEAVE BALANCE */}
            <button onClick={() => setActiveTab('leave')} className={`flex items-center px-6 py-4 font-medium whitespace-nowrap transition ${activeTab === 'leave' ? 'border-b-2 border-blue-600 text-blue-600 bg-white' : 'text-gray-500'}`}>
                <CalendarCheck size={18} className="mr-2"/> Leave Balance
            </button>

            <button onClick={() => setActiveTab('loans')} className={`flex items-center px-6 py-4 font-medium whitespace-nowrap transition ${activeTab === 'loans' ? 'border-b-2 border-blue-600 text-blue-600 bg-white' : 'text-gray-500'}`}>
                <Banknote size={18} className="mr-2"/> Loan Ledger
            </button>
            <button onClick={() => setActiveTab('overtime')} className={`flex items-center px-6 py-4 font-medium whitespace-nowrap transition ${activeTab === 'overtime' ? 'border-b-2 border-blue-600 text-blue-600 bg-white' : 'text-gray-500'}`}>
                <Clock size={18} className="mr-2"/> Overtime History
            </button>
        </div>

        <div className="p-8">
            
            {/* 1. OVERVIEW */}
            {(activeTab === 'overview' || window.matchMedia('print').matches) && (
                <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Personal & Job Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-12">
                        <div><span className="block text-gray-500 text-sm">Email</span> <span className="font-medium">{employee.email || 'N/A'}</span></div>
                        <div><span className="block text-gray-500 text-sm">Phone</span> <span className="font-medium">{employee.phone || 'N/A'}</span></div>
                        <div><span className="block text-gray-500 text-sm">Address</span> <span className="font-medium">{employee.address || 'N/A'}</span></div>
                        <div><span className="block text-gray-500 text-sm">Status</span> <span className="uppercase px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded font-bold">{employee.status}</span></div>
                        <div><span className="block text-gray-500 text-sm">Basic Salary</span> <span className="font-medium">৳ {Number(employee.basic_salary).toLocaleString()}</span></div>
                        <div><span className="block text-gray-500 text-sm">Joining Date</span> <span className="font-medium">{new Date(employee.joining_date).toDateString()}</span></div>
                        
                        {/* Bank Info */}
                        <div className="md:col-span-2 mt-4 pt-4 border-t">
                            <h4 className="text-sm font-bold text-gray-700 mb-2">Bank Information</h4>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div><span className="text-gray-500">Bank:</span> {employee.bank_name || 'N/A'}</div>
                                <div><span className="text-gray-500">Branch:</span> {employee.bank_branch || 'N/A'}</div>
                                <div><span className="text-gray-500">Account:</span> {employee.bank_account_no || 'N/A'}</div>
                                <div><span className="text-gray-500">Routing:</span> {employee.bank_routing_no || 'N/A'}</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 2. LEAVE BALANCE TAB (NEW) */}
            {activeTab === 'leave' && (
                <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <CalendarCheck className="text-teal-600"/> Annual Leave Balance ({new Date().getFullYear()})
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {leaveBalance.map((item, idx) => (
                            <div key={idx} className="bg-white border rounded-xl p-4 shadow-sm text-center">
                                <h4 className="text-gray-500 text-xs uppercase font-bold tracking-wider mb-2">{item.type_name}</h4>
                                <div className="text-3xl font-bold text-gray-800">{item.balance}</div>
                                <div className="text-xs text-gray-400 mt-1">
                                    Used: <span className="text-red-500 font-bold">{item.used}</span> / Total: {item.total_allowed}
                                </div>
                                {/* Progress Bar */}
                                <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                    <div 
                                        className={`h-1.5 rounded-full ${item.balance < 2 ? 'bg-red-500' : 'bg-teal-500'}`} 
                                        style={{ width: `${(item.balance / item.total_allowed) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <p className="text-xs text-gray-400 italic">* Balances reset automatically on January 1st every year.</p>
                </div>
            )}

            {/* 3. LOANS */}
            {activeTab === 'loans' && (
                <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><Banknote className="text-blue-600"/> Loan Applications</h3>
                    {history.loans.length === 0 ? <p className="text-gray-400 mb-8">No loans found.</p> : (
                        <table className="w-full text-left border text-sm mb-8">
                            <thead className="bg-gray-50 text-gray-600 uppercase">
                                <tr><th className="p-3 border">Date</th><th className="p-3 border">Amount</th><th className="p-3 border">Monthly</th><th className="p-3 border">Paid</th><th className="p-3 border">Status</th></tr>
                            </thead>
                            <tbody>
                                {history.loans.map(loan => (
                                    <tr key={loan.id} className="hover:bg-gray-50">
                                        <td className="p-3 border">{new Date(loan.date).toLocaleDateString()}</td>
                                        <td className="p-3 border font-bold">৳ {loan.amount}</td>
                                        <td className="p-3 border">৳ {loan.monthly_deduction}</td>
                                        <td className="p-3 border text-green-600">৳ {loan.paid_amount}</td>
                                        <td className="p-3 border"><span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-bold uppercase">{loan.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><FileText className="text-green-600"/> Repayment Ledger</h3>
                    {history.ledger.length === 0 ? <p className="text-gray-400">No deductions yet.</p> : (
                        <table className="w-full text-left border text-sm">
                            <thead className="bg-green-50 text-green-800 uppercase">
                                <tr><th className="p-3 border">Month</th><th className="p-3 border">Details</th><th className="p-3 border text-right">Deducted</th></tr>
                            </thead>
                            <tbody>
                                {history.ledger.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-green-50">
                                        <td className="p-3 border font-bold">{item.month}</td>
                                        <td className="p-3 border">{item.description}</td>
                                        <td className="p-3 border text-right font-bold text-red-600">- ৳ {Number(item.amount).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {/* 4. OVERTIME */}
            {activeTab === 'overtime' && (
                <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><Clock className="text-purple-600"/> Overtime History</h3>
                    {history.otPaymentHistory.length === 0 ? <p className="text-gray-400 mb-8">No payments.</p> : (
                        <table className="w-full text-left border text-sm mb-8">
                            <thead className="bg-purple-50 text-purple-800 uppercase">
                                <tr><th className="p-3 border">Month</th><th className="p-3 border">Details</th><th className="p-3 border text-right">Paid</th></tr>
                            </thead>
                            <tbody>
                                {history.otPaymentHistory.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-purple-50">
                                        <td className="p-3 border font-bold">{item.month}</td>
                                        <td className="p-3 border">{item.description}</td>
                                        <td className="p-3 border text-right font-bold text-green-600">+ ৳ {Number(item.amount).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

        </div>
      </div>
    </div>
  );
};

export default EmployeeView;