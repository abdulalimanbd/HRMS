import React, { useState, useEffect } from 'react';
import client from '../api/client';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { toast } from 'react-toastify';
import { Banknote, Calendar } from 'lucide-react';

const SalaryAdvance = () => {
  const [employees, setEmployees] = useState([]);
  
  // ফর্মে loan_date যোগ করা হলো (ডিফল্ট: আজকের তারিখ)
  const [formData, setFormData] = useState({
    employee_id: '',
    amount: '',
    installments: 1,
    month_year: new Date().toISOString().slice(0, 7), // "2025-12"
    loan_date: new Date().toISOString().split('T')[0], // "2025-12-10"
    reason: ''
  });

  useEffect(() => {
    client.get('/employees').then(res => setEmployees(res.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const monthly = Number(formData.amount) / Number(formData.installments);
    
    const payload = {
        ...formData,
        monthly_deduction: monthly
    };

    try {
      await client.post('/payroll/advance', payload);
      toast.success(`Loan Recorded! Date: ${formData.loan_date}`);
      
      // রিসেট ফর্ম
      setFormData({ 
          ...formData, 
          amount: '', 
          installments: 1, 
          reason: '',
          loan_date: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      toast.error('Failed to add advance');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow border border-red-100">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Banknote className="text-red-500"/> Loan & Advance Entry
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
            <label className="block text-gray-700 font-bold mb-2">Select Employee</label>
            <select 
                className="w-full border rounded px-3 py-2 bg-white"
                value={formData.employee_id}
                onChange={e => setFormData({...formData, employee_id: e.target.value})}
                required
            >
                <option value="">-- Choose Employee --</option>
                {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.first_name} {e.last_name} ({e.employee_id})</option>
                ))}
            </select>
        </div>

        {/* নতুন ফিল্ড: লোন নেওয়ার তারিখ */}
        <div className="mb-4">
            <Input 
                label="Loan Taken Date" 
                type="date" 
                required 
                value={formData.loan_date} 
                onChange={e => setFormData({...formData, loan_date: e.target.value})} 
            />
        </div>

        <div className="grid grid-cols-2 gap-4">
            <Input 
                label="Total Loan Amount" type="number" required 
                value={formData.amount} 
                onChange={e => setFormData({...formData, amount: e.target.value})} 
            />
            
            <Input 
                label="Installments (Months)" type="number" required 
                placeholder="e.g. 10"
                value={formData.installments} 
                onChange={e => setFormData({...formData, installments: e.target.value})} 
            />
        </div>

        <div className="bg-gray-100 p-3 rounded mb-4 text-sm flex justify-between items-center">
            <span>Monthly Deduction:</span>
            <strong className="text-red-600 text-lg">৳ {formData.amount && formData.installments ? (formData.amount / formData.installments).toFixed(2) : 0}</strong>
        </div>

        <div className="mb-4">
            <label className="block text-gray-700 font-bold mb-2">Deduction Start Month</label>
            <input 
                type="month" className="w-full border rounded px-3 py-2"
                value={formData.month_year}
                onChange={e => setFormData({...formData, month_year: e.target.value})} 
                required
            />
            <p className="text-xs text-gray-500 mt-1">Installment will be deducted starting from this salary month.</p>
        </div>

        <Input 
            label="Reason / Note" 
            placeholder="e.g. Personal Loan for Medical"
            value={formData.reason} 
            onChange={e => setFormData({...formData, reason: e.target.value})} 
        />

        <Button text="Save Loan Entry" type="submit" variant="danger" fullWidth />
      </form>
    </div>
  );
};

export default SalaryAdvance;