import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';
// এখানে সব আইকন একসাথে ইম্পোর্ট করা হলো (কোনো ডুপ্লিকেট নেই)
import { Play, Eye, Trash2 } from 'lucide-react';

const PayrunGenerator = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)); // Default: Current YYYY-MM
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  // হিস্ট্রি লোড করা
  const fetchHistory = async () => {
    try {
      const res = await client.get('/payroll/history');
      setHistory(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  // স্যালারি জেনারেট করা
  const handleGenerate = async () => {
    if (!confirm(`Are you sure you want to generate salary for ${month}?`)) return;
    
    setLoading(true);
    try {
      await client.post('/payroll/generate', { month_year: month });
      toast.success('Salary Sheet Generated! 🚀');
      fetchHistory();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Generation Failed');
    }
    setLoading(false);
  };

  // ডিলিট ফাংশন (নতুন যোগ করা হয়েছে)
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this payrun? This cannot be undone.')) return;
    try {
      await client.delete(`/payroll/${id}`);
      toast.success('Deleted Successfully');
      fetchHistory(); // লিস্ট রিফ্রেশ হবে
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Monthly Salary Generator</h2>

      {/* Generator Box */}
      <div className="bg-white p-8 rounded-xl shadow border border-blue-100 mb-8 flex items-center justify-between">
        <div>
            <h3 className="text-lg font-bold text-gray-700">Select Month</h3>
            <p className="text-sm text-gray-500">System will calculate salary for all active employees.</p>
        </div>
        <div className="flex gap-4 items-end">
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Month</label>
                <input 
                    type="month" 
                    value={month} 
                    onChange={e => setMonth(e.target.value)}
                    className="border rounded px-3 py-2 text-lg focus:outline-blue-500"
                />
            </div>
            <Button text="Generate Salary" onClick={handleGenerate} loading={loading}>
                <Play size={18} className="mr-2" />
            </Button>
        </div>
      </div>

      {/* History List */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="p-6 border-b">
            <h3 className="text-lg font-bold text-gray-800">Generated Payruns</h3>
        </div>
        <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                    <th className="p-4">Month</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Created At</th>
                    <th className="p-4 text-center">Actions</th>
                </tr>
            </thead>
            <tbody>
                {history.length === 0 ? (
                    <tr><td colSpan="4" className="p-6 text-center text-gray-400">No records found.</td></tr>
                ) : (
                    history.map(item => (
                        <tr key={item.id} className="border-b hover:bg-gray-50 transition">
                            <td className="p-4 font-bold text-gray-800">{item.month_year}</td>
                            <td className="p-4">
                                <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold uppercase">
                                    {item.status}
                                </span>
                            </td>
                            <td className="p-4 text-sm text-gray-600">
                                {new Date(item.created_at).toLocaleDateString()}
                            </td>
                            <td className="p-4 flex justify-center gap-2">
                                {/* ভিউ বাটন */}
                                <button 
                                    onClick={() => navigate(`/payroll/sheet/${item.id}`)}
                                    className="flex items-center px-3 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition"
                                    title="View Sheet"
                                >
                                    <Eye size={16} className="mr-1"/> View
                                </button>

                                {/* ডিলিট বাটন (নতুন) */}
                                <button 
                                    onClick={() => handleDelete(item.id)}
                                    className="flex items-center px-3 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100 transition"
                                    title="Delete Payrun"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </td>
                        </tr>
                    ))
                )}
            </tbody>
        </table>
      </div>
    </div>
  );
};

export default PayrunGenerator;