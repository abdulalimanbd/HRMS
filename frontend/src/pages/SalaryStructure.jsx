import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import client from '../api/client';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';

import { Calculator, Save, ArrowLeft, RefreshCw, Edit } from 'lucide-react';


const SalaryStructure = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editEmpId = searchParams.get('emp');

  const [employees, setEmployees] = useState([]);
  const [allComponents, setAllComponents] = useState([]); // সেটিংস থেকে আসা সব কম্পোনেন্ট
  const [loading, setLoading] = useState(false);

  // ফর্ম স্টেট
  const [selectedEmp, setSelectedEmp] = useState('');
  const [grossSalary, setGrossSalary] = useState(0);
  const [breakdown, setBreakdown] = useState([]);

  // ১. পেজ লোড হলে এমপ্লয়ি এবং কম্পোনেন্ট লিস্ট আনো
  useEffect(() => {
    loadInitialData();
  }, []);

  // ২. যখনই এমপ্লয়ি সিলেক্ট হবে বা ইউজার এডিট মোডে আসবে
  useEffect(() => {
    if (selectedEmp && allComponents.length > 0) {
        loadEmployeeData(selectedEmp);
    }
  }, [selectedEmp, allComponents]);

  const loadInitialData = async () => {
    try {
      const empRes = await client.get('/employees');
      const compRes = await client.get('/payroll/components');
      
      setEmployees(empRes.data);
      setAllComponents(compRes.data);

      // যদি URL এ ID থাকে, সেটা সিলেক্ট করো
      if (editEmpId) setSelectedEmp(editEmpId);

    } catch (error) {
      toast.error('Failed to load system data');
    }
  };

  const loadEmployeeData = async (empId) => {
    try {
      const res = await client.get(`/payroll/salary/${empId}`);
      
      if (res.data) {
        // যদি আগের স্যালারি থাকে
        setGrossSalary(res.data.gross_salary);
        
        // --- MERGE LOGIC (খুব গুরুত্বপূর্ণ) ---
        // আগের সেভ করা ব্রেকডাউন
        let savedBreakdown = [];
        try {
             savedBreakdown = typeof res.data.breakdown === 'string' 
                ? JSON.parse(res.data.breakdown) 
                : res.data.breakdown;
        } catch(e) {}

        // আমরা সেটিংসের সব কম্পোনেন্ট লুপ করবো
        // যদি সেভ করা ডাটায় থাকে, সেটা নেবো। না থাকলে ডিফল্ট ০ বসাবো।
        const merged = allComponents.map(comp => {
            const existing = Array.isArray(savedBreakdown) 
                ? savedBreakdown.find(s => s.name === comp.name) // নাম দিয়ে ম্যাচিং
                : null;
            
            if (existing) {
                return { ...existing, id: comp.id, type: comp.type }; // টাইপ আপডেট রাখা ভালো
            } else {
                return { 
                    id: comp.id,
                    name: comp.name, 
                    type: comp.type, 
                    mode: 'percent', 
                    value: 0, 
                    amount: 0 
                };
            }
        });
        setBreakdown(merged);

      } else {
        // যদি স্যালারি সেট করা না থাকে (একদম নতুন)
        setGrossSalary(0);
        const initial = allComponents.map(c => ({
            id: c.id,
            name: c.name,
            type: c.type,
            mode: 'percent',
            value: 0,
            amount: 0
        }));
        setBreakdown(initial);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // ইনপুট হ্যান্ডলার
  const handleInputChange = (index, field, val) => {
    const newBreakdown = [...breakdown];
    newBreakdown[index][field] = val;
    calculateAmount(newBreakdown[index], grossSalary);
    setBreakdown(newBreakdown);
  };

  // গ্রস চেঞ্জ হলে অটো ক্যালকুলেশন
  const handleGrossChange = (val) => {
    setGrossSalary(val);
    const newBreakdown = breakdown.map(item => {
        calculateAmount(item, val);
        return item;
    });
    setBreakdown(newBreakdown);
  };

  const calculateAmount = (item, gross) => {
    if (item.mode === 'percent') {
        item.amount = (Number(gross) * Number(item.value)) / 100;
    } else {
        item.amount = Number(item.value);
    }
  };

  // সাবমিট
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEmp || grossSalary <= 0) {
        toast.warning('Please select employee and enter gross salary');
        return;
    }
    setLoading(true);
    try {
        await client.post('/payroll/salary', {
            employee_id: selectedEmp,
            gross_salary: grossSalary,
            breakdown: breakdown,
            effective_from: new Date().toISOString().split('T')[0]
        });
        toast.success('Structure Saved Successfully!');
        navigate('/payroll/list');
    } catch (error) {
        toast.error('Failed to save');
    }
    setLoading(false);
  };

  // টোটাল
  const totalEarnings = breakdown.filter(i => i.type === 'earning').reduce((s, i) => s + i.amount, 0);
  const totalDeductions = breakdown.filter(i => i.type === 'deduction').reduce((s, i) => s + i.amount, 0);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center mb-6">
        <button onClick={() => navigate('/payroll/list')} className="mr-4 text-gray-500 hover:text-blue-600">
            <ArrowLeft />
        </button>
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Calculator className="text-blue-600"/> Salary Structure Setup
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* বাম পাশ: সিলেকশন */}
        <div className="md:col-span-1 bg-white p-6 rounded-xl shadow border border-blue-100 h-fit sticky top-4">
            <h3 className="font-bold text-lg mb-4 text-gray-700">1. Basic Info</h3>
            
            <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Employee</label>
                <select 
                    className="w-full px-3 py-2 border rounded-lg bg-white focus:outline-blue-500"
                    value={selectedEmp}
                    onChange={e => setSelectedEmp(e.target.value)}
                >
                    <option value="">-- Select Employee --</option>
                    {employees.map(e => (
                        <option key={e.id} value={e.id}>{e.first_name} {e.last_name} ({e.employee_id})</option>
                    ))}
                </select>
            </div>

            <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">Total Gross Salary</label>
                <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500 font-bold">৳</span>
                    <input 
                        type="number"
                        className="w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 font-bold text-xl text-gray-800"
                        value={grossSalary}
                        onChange={e => handleGrossChange(e.target.value)}
                        placeholder="0"
                    />
                </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border">
                <h4 className="font-bold text-gray-600 mb-2 border-b pb-1 text-sm uppercase">Calculation Summary</h4>
                <div className="flex justify-between text-sm mb-1">
                    <span>Total Earnings:</span>
                    <span className="font-mono text-green-600 font-bold">{totalEarnings.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm mb-1">
                    <span>Total Deductions:</span>
                    <span className="font-mono text-red-500 font-bold">-{totalDeductions.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2 bg-white p-2 rounded border border-gray-100 shadow-sm">
                    <span>Net Pay:</span>
                    <span className="font-mono text-blue-600">{(totalEarnings - totalDeductions).toFixed(2)}</span>
                </div>
            </div>

            <Button text="Save Structure" type="submit" fullWidth loading={loading} className="mt-6">
                <Save size={18} className="mr-2"/>
            </Button>
        </div>

        {/* ডান পাশ: ব্রেকডাউন */}
        <div className="md:col-span-2 bg-white p-6 rounded-xl shadow border border-gray-200">
            <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg text-gray-700">2. Component Breakdown</h3>
            
            <div className="flex gap-2">
                {/* সেটিংস পেজে যাওয়ার বাটন - নাম বদলানোর জন্য */}
                <button 
                    type="button"
                    onClick={() => navigate('/payroll/settings')}
                    className="text-xs flex items-center bg-gray-100 text-gray-600 px-2 py-1 rounded hover:bg-gray-200 border"
                    title="Add new component or Rename existing ones"
                >
                    <Edit size={12} className="mr-1"/> Manage / Rename Components
                </button>

                <button 
                    type="button" 
                    onClick={() => loadEmployeeData(selectedEmp)} 
                    className="text-xs flex items-center text-blue-600 hover:underline"
                >
                    <RefreshCw size={12} className="mr-1"/> Reset
                </button>
            </div>
        </div>

            {breakdown.length === 0 ? (
                <div className="text-center py-10 text-gray-400 bg-gray-50 rounded border border-dashed">
                    Select an employee to verify components. <br/>
                    If empty, go to <b>Payroll Settings</b> to add components first.
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-100 text-xs uppercase text-gray-600">
                            <tr>
                                <th className="p-3 border">Component</th>
                                <th className="p-3 border text-center">Type</th>
                                <th className="p-3 border w-32">Calculation Mode</th>
                                <th className="p-3 border w-24">Value</th>
                                <th className="p-3 border text-right">Amount (৳)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {breakdown.map((item, index) => (
                                <tr key={index} className="hover:bg-blue-50 transition">
                                    <td className="p-3 border font-medium text-gray-800">
                                        {item.name}
                                    </td>
                                    <td className="p-3 border text-center">
                                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                                            item.type === 'earning' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                        }`}>
                                            {item.type}
                                        </span>
                                    </td>
                                    <td className="p-3 border">
                                        <select 
                                            className="w-full px-2 py-1 border rounded text-sm bg-white focus:outline-blue-500"
                                            value={item.mode}
                                            onChange={e => handleInputChange(index, 'mode', e.target.value)}
                                        >
                                            <option value="percent">% Percentage</option>
                                            <option value="fixed">৳ Fixed Amount</option>
                                        </select>
                                    </td>
                                    <td className="p-3 border">
                                        <input 
                                            type="number"
                                            className="w-full px-2 py-1 border rounded text-sm text-center focus:ring-2 focus:ring-blue-500"
                                            value={item.value}
                                            onChange={e => handleInputChange(index, 'value', e.target.value)}
                                            onFocus={e => e.target.select()}
                                        />
                                    </td>
                                    <td className="p-3 border text-right font-mono font-bold text-gray-700 bg-gray-50">
                                        {item.amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

      </form>
    </div>
  );
};

export default SalaryStructure;