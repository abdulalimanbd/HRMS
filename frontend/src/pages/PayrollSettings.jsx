import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import ActionButtons from '../components/common/ActionButtons';
import { toast } from 'react-toastify';
import { Plus, ArrowLeft } from 'lucide-react';

const PayrollSettings = () => {
  const navigate = useNavigate();
  const [components, setComponents] = useState([]);
  const [formData, setFormData] = useState({ name: '', type: 'earning' });
  const [editId, setEditId] = useState(null);

  useEffect(() => { fetchComponents(); }, []);

  const fetchComponents = async () => {
    const res = await client.get('/payroll/components');
    setComponents(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await client.put(`/payroll/components/${editId}`, formData);
        toast.success('Updated');
      } else {
        await client.post('/payroll/components', formData);
        toast.success('Added');
      }
      setFormData({ name: '', type: 'earning' });
      setEditId(null);
      fetchComponents();
    } catch (err) { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if(!confirm('Delete?')) return;
    try { await client.delete(`/payroll/components/${id}`); fetchComponents(); } 
    catch(e) { toast.error('Error'); }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center mb-6">
         <button onClick={() => navigate('/settings')} className="mr-4 text-gray-500"><ArrowLeft/></button>
         <h2 className="text-2xl font-bold text-gray-800">Salary Components</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ADD/EDIT FORM */}
        <div className="bg-white p-6 rounded-xl shadow border border-blue-100 h-fit sticky top-4">
            <h3 className="font-bold text-lg mb-4 text-blue-600">
                {editId ? 'Edit Component' : 'Add New Component'}
            </h3>
            <form onSubmit={handleSubmit}>
                <Input label="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                <div className="mb-4">
                    <label className="block text-gray-700 font-bold mb-2">Type</label>
                    <select className="w-full border rounded px-3 py-2" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                        <option value="earning">Earning (+)</option>
                        <option value="deduction">Deduction (-)</option>
                    </select>
                </div>
                {/* BUTTON IS HERE */}
                <Button text={editId ? "Update" : "Add Component"} type="submit" fullWidth>
                    {!editId && <Plus size={16} className="mr-2"/>}
                </Button>
                {editId && <button type="button" onClick={() => {setEditId(null); setFormData({name:'',type:'earning'})}} className="mt-2 text-sm text-gray-500 w-full text-center hover:text-red-500">Cancel Edit</button>}
            </form>
        </div>

        {/* COMPONENT LIST */}
        <div className="md:col-span-2 bg-white p-6 rounded-xl shadow border">
            <h3 className="font-bold mb-4">Active Components</h3>
            <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr><th className="p-3">Name</th><th className="p-3">Type</th><th className="p-3">Action</th></tr>
                </thead>
                <tbody>
                    {components.map(c => (
                        <tr key={c.id} className="border-b">
                            <td className="p-3 font-medium">{c.name}</td>
                            <td className="p-3"><span className={`px-2 py-1 rounded text-xs uppercase ${c.type === 'earning' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{c.type}</span></td>
                            <td className="p-3">
                                <ActionButtons 
                                    onEdit={() => { setFormData({name: c.name, type: c.type}); setEditId(c.id); }}
                                    onDelete={() => handleDelete(c.id)}
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default PayrollSettings;