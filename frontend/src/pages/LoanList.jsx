import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import PrintHeader from '../components/common/PrintHeader';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { toast } from 'react-toastify';
import { Printer, Trash2, Edit, Plus, Eye, X, Calendar, FileText } from 'lucide-react';

const LoanList = () => {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals State
  const [editingLoan, setEditingLoan] = useState(null);
  const [viewingLoan, setViewingLoan] = useState(null);

  // Edit Form State
  const [editForm, setEditForm] = useState({
    amount: 0,
    installments: 1,
    loan_date: '',
    month_year: '',
    reason: ''
  });

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const res = await client.get('/payroll/loans');
      setLoans(res.data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  // Delete Loan
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this loan entry?')) return;
    try {
      await client.delete(`/payroll/loans/${id}`);
      toast.success('Deleted Successfully');
      fetchLoans();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    }
  };

  // Start Edit
  const startEdit = (loan) => {
    setEditingLoan(loan);
    // তারিখ ফরম্যাট YYYY-MM-DD তে কনভার্ট করা (ইনপুটের জন্য)
    const dateStr = new Date(loan.date).toISOString().split('T')[0];
    
    setEditForm({
        amount: loan.amount,
        installments: loan.installments,
        loan_date: dateStr,
        month_year: loan.month_year,
        reason: loan.reason || ''
    });
  };

  // Save Edit
  const saveEdit = async (e) => {
    e.preventDefault();
    try {
        const monthly = Number(editForm.amount) / Number(editForm.installments);
        await client.put(`/payroll/loans/${editingLoan.id}`, {
            ...editForm,
            monthly_deduction: monthly
        });
        toast.success('Loan Updated!');
        setEditingLoan(null);
        fetchLoans();
    } catch (error) {
        toast.error('Update failed');
    }
  };

  return (
    <div className="max-w-6xl mx-auto bg-white min-h-screen p-8 shadow-lg print:shadow-none print:w-full">
      
      {/* Header Actions */}
      <div className="flex justify-between items-center mb-6 no-print">
        <h2 className="text-2xl font-bold text-gray-800">Loan & Advance Register</h2>
        <div className="flex gap-2">
            <Button text="New Entry" onClick={() => navigate('/payroll/advance')}>
                <Plus size={18} className="mr-2"/>
            </Button>
            <Button text="Print List" variant="outline" onClick={() => window.print()}>
                <Printer size={18} className="mr-2"/>
            </Button>
        </div>
      </div>

      <div className="hidden print:block mb-4"><PrintHeader title="Loan Status Report" /></div>

      {/* Loan Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse border border-gray-300 text-sm">
            <thead>
                <tr className="bg-gray-100 text-gray-700 uppercase text-xs">
                    <th className="border p-2">Date</th>
                    <th className="border p-2">Employee</th>
                    <th className="border p-2 text-right">Amount</th>
                    <th className="border p-2 text-right">Paid</th>
                    <th className="border p-2 text-right">Balance</th>
                    <th className="border p-2 text-center">Installments</th>
                    <th className="border p-2 text-center">Start Month</th>
                    <th className="border p-2 text-center">Status</th>
                    <th className="border p-2 text-center no-print">Actions</th>
                </tr>
            </thead>
            <tbody>
                {loans.map((loan) => (
                    <tr key={loan.id} className="hover:bg-gray-50">
                        <td className="border p-2">{new Date(loan.date).toLocaleDateString()}</td>
                        <td className="border p-2">
                            <span className="font-bold block">{loan.first_name} {loan.last_name}</span>
                            <span className="text-xs text-gray-500">{loan.emp_code}</span>
                        </td>
                        <td className="border p-2 text-right font-bold">
                            {Number(loan.amount).toLocaleString()}
                        </td>
                        <td className="border p-2 text-right text-green-600">
                            {Number(loan.paid_amount).toLocaleString()}
                        </td>
                        <td className="border p-2 text-right text-red-500 font-bold">
                            {(loan.amount - loan.paid_amount).toLocaleString()}
                        </td>
                        <td className="border p-2 text-center">
                            {loan.installments} <span className="text-xs text-gray-400">({Math.round(loan.monthly_deduction)}/m)</span>
                        </td>
                        <td className="border p-2 text-center font-mono">{loan.month_year}</td>
                        <td className="border p-2 text-center">
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                loan.paid_amount >= loan.amount ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                                {loan.paid_amount >= loan.amount ? 'Closed' : 'Running'}
                            </span>
                        </td>
                        <td className="border p-2 text-center no-print">
                            <div className="flex justify-center gap-1">
                                <button onClick={() => setViewingLoan(loan)} className="p-1 bg-gray-100 rounded hover:bg-gray-200 text-gray-600" title="View Details"><Eye size={16}/></button>
                                <button onClick={() => startEdit(loan)} className="p-1 bg-blue-50 rounded hover:bg-blue-100 text-blue-600" title="Edit"><Edit size={16}/></button>
                                <button onClick={() => handleDelete(loan.id)} className="p-1 bg-red-50 rounded hover:bg-red-100 text-red-600" title="Delete"><Trash2 size={16}/></button>
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>

      {/* --- EDIT MODAL (Full Form) --- */}
      {editingLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h3 className="text-lg font-bold">Edit Loan Entry</h3>
                    <button onClick={() => setEditingLoan(null)} className="text-gray-500 hover:text-red-500"><X/></button>
                </div>
                <form onSubmit={saveEdit}>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Loan Amount" type="number" value={editForm.amount} onChange={e => setEditForm({...editForm, amount: e.target.value})} required />
                        <Input label="Installments" type="number" value={editForm.installments} onChange={e => setEditForm({...editForm, installments: e.target.value})} required />
                    </div>
                    <Input label="Loan Taken Date" type="date" value={editForm.loan_date} onChange={e => setEditForm({...editForm, loan_date: e.target.value})} required />
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Deduction Start Month</label>
                        <input type="month" className="w-full border rounded px-3 py-2" value={editForm.month_year} onChange={e => setEditForm({...editForm, month_year: e.target.value})} required />
                    </div>
                    <Input label="Reason" value={editForm.reason} onChange={e => setEditForm({...editForm, reason: e.target.value})} />
                    
                    <div className="bg-gray-100 p-3 rounded mb-4 text-sm">
                        New Monthly Deduction: <strong>৳ {(Number(editForm.amount) / Number(editForm.installments)).toFixed(2)}</strong>
                    </div>

                    <Button text="Update Loan" type="submit" fullWidth />
                </form>
            </div>
        </div>
      )}

      {/* --- VIEW MODAL (Specific Loan History) --- */}
      {viewingLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-lg relative">
                <button onClick={() => setViewingLoan(null)} className="absolute top-4 right-4 text-gray-500 hover:text-red-500"><X/></button>
                
                <h3 className="text-xl font-bold text-gray-800 mb-2">Loan Details</h3>
                <div className="flex items-center gap-3 mb-6 bg-blue-50 p-3 rounded-lg border border-blue-100">
                    <div className="w-10 h-10 bg-blue-200 rounded-full flex items-center justify-center font-bold text-blue-800">
                        {viewingLoan.first_name[0]}
                    </div>
                    <div>
                        <p className="font-bold text-gray-800">{viewingLoan.first_name} {viewingLoan.last_name}</p>
                        <p className="text-xs text-gray-500">{viewingLoan.designation} ({viewingLoan.emp_code})</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-y-4 text-sm mb-6">
                    <div><span className="block text-gray-500">Loan Date</span> <b>{new Date(viewingLoan.date).toLocaleDateString()}</b></div>
                    <div><span className="block text-gray-500">Start Deduction</span> <b>{viewingLoan.month_year}</b></div>
                    <div><span className="block text-gray-500">Total Amount</span> <b className="text-lg">৳ {Number(viewingLoan.amount).toLocaleString()}</b></div>
                    <div><span className="block text-gray-500">Paid So Far</span> <b className="text-green-600 text-lg">৳ {Number(viewingLoan.paid_amount).toLocaleString()}</b></div>
                    <div><span className="block text-gray-500">Remaining</span> <b className="text-red-500 text-lg">৳ {(viewingLoan.amount - viewingLoan.paid_amount).toLocaleString()}</b></div>
                    <div><span className="block text-gray-500">Installment Plan</span> <b>{viewingLoan.installments} Months</b> (৳ {Math.round(viewingLoan.monthly_deduction)}/m)</div>
                </div>

                <div className="bg-gray-50 p-4 rounded border">
                    <h4 className="font-bold text-xs text-gray-500 uppercase mb-2 flex items-center gap-1"><FileText size={14}/> Reason / Note</h4>
                    <p className="text-gray-700 italic text-sm">{viewingLoan.reason || "No notes added."}</p>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default LoanList;