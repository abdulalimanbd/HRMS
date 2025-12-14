import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import ActionButtons from '../components/common/ActionButtons';
import { toast } from 'react-toastify';
import { ArrowLeft, Plus } from 'lucide-react';

const LeaveSettings = () => {
  const navigate = useNavigate();
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // ফর্ম হ্যান্ডলিং
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    max_days_per_year: '',
    is_paid: true
  });

  // ডাটা লোড
  useEffect(() => {
    fetchTypes();
  }, []);

  const fetchTypes = async () => {
    setLoading(true);
    try {
      const res = await client.get('/leaves/types');
      setTypes(res.data);
    } catch (error) {
      toast.error('Failed to load types');
    }
    setLoading(false);
  };

  // সাবমিট (Create/Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await client.put(`/leaves/types/${editId}`, formData);
        toast.success('Updated Successfully!');
      } else {
        await client.post('/leaves/types', formData);
        toast.success('Created Successfully!');
      }
      setShowForm(false);
      setFormData({ name: '', max_days_per_year: '', is_paid: true });
      setEditId(null);
      fetchTypes();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  // এডিট বাটনে ক্লিক করলে
  const handleEdit = (item) => {
    setFormData({
        name: item.name,
        max_days_per_year: item.max_days_per_year,
        is_paid: item.is_paid
    });
    setEditId(item.id);
    setShowForm(true);
  };

  // ডিলিট
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await client.delete(`/leaves/types/${id}`);
      toast.success('Deleted');
      fetchTypes();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => navigate('/leaves')} className="flex items-center text-gray-500 hover:text-blue-600">
            <ArrowLeft size={18} className="mr-1" /> Back to Applications
        </button>
        <h2 className="text-2xl font-bold text-gray-800">Leave Type Settings</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* বাম পাশ: লিস্ট */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-sm border p-6">
            <div className="flex justify-between mb-4">
                <h3 className="font-bold text-lg">Existing Leave Types</h3>
                {!showForm && (
                    <Button text="Add New" onClick={() => setShowForm(true)} size="sm">
                        <Plus size={16} className="mr-1"/>
                    </Button>
                )}
            </div>

            <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                        <th className="p-3">Name</th>
                        <th className="p-3">Days/Year</th>
                        <th className="p-3">Type</th>
                        <th className="p-3 text-center">Actions</th>
                    </tr>
                </thead>
                <tbody className="text-sm">
                    {types.map(t => (
                        <tr key={t.id} className="border-b hover:bg-gray-50">
                            <td className="p-3 font-semibold">{t.name}</td>
                            <td className="p-3">{t.max_days_per_year}</td>
                            <td className="p-3">
                                {t.is_paid ? 
                                    <span className="text-green-600 bg-green-50 px-2 py-1 rounded text-xs">Paid</span> : 
                                    <span className="text-red-600 bg-red-50 px-2 py-1 rounded text-xs">Unpaid</span>
                                }
                            </td>
                            <td className="p-3 flex justify-center">
                                <ActionButtons 
                                    onEdit={() => handleEdit(t)}
                                    onDelete={() => handleDelete(t.id)}
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {/* ডান পাশ: ফর্ম (যদি শো করা থাকে) */}
        {showForm && (
            <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-6 h-fit">
                <h3 className="font-bold text-lg mb-4 text-blue-600">
                    {editId ? 'Edit Leave Type' : 'Create New Type'}
                </h3>
                <form onSubmit={handleSubmit}>
                    <Input 
                        label="Leave Name" 
                        placeholder="e.g. Maternity Leave"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        required
                    />
                    <Input 
                        label="Max Days per Year" 
                        type="number"
                        placeholder="e.g. 15"
                        value={formData.max_days_per_year}
                        onChange={e => setFormData({...formData, max_days_per_year: e.target.value})}
                        required
                    />
                    
                    <div className="mb-4">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={formData.is_paid}
                                onChange={e => setFormData({...formData, is_paid: e.target.checked})}
                                className="w-4 h-4 text-blue-600"
                            />
                            <span className="text-gray-700 font-medium">Is Paid Leave?</span>
                        </label>
                        <p className="text-xs text-gray-400 mt-1 ml-6">Uncheck for Loss of Pay (LWP)</p>
                    </div>

                    <div className="flex gap-2 mt-6">
                        <Button text="Cancel" variant="outline" onClick={() => {setShowForm(false); setEditId(null);}} fullWidth />
                        <Button text="Save" type="submit" fullWidth />
                    </div>
                </form>
            </div>
        )}

      </div>
    </div>
  );
};

export default LeaveSettings;