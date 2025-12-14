import React, { useState, useEffect } from 'react';
import client from '../api/client';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import PrintHeader from '../components/common/PrintHeader';
import ShiftSettingsForm from '../components/settings/ShiftSettingsForm';
import { toast } from 'react-toastify';
import { Building, Clock, AlertTriangle, Trash2, Plus } from 'lucide-react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('company');
  const [loading, setLoading] = useState(false);
  const [leaveTypes, setLeaveTypes] = useState([]);
  
  // Policy History List
  const [policies, setPolicies] = useState([]);
  
  // Company Form Data
  const [formData, setFormData] = useState({
    company_name: '', address: '', phone: '', email: '', website: '',
    currency_symbol: '৳', weekend: 'Friday'
  });

  // New Policy Form
  const [policyForm, setPolicyForm] = useState({
    effective_from: '',
    late_calc_method: 'monthly',
    late_penalty_type: 'salary',
    deduct_leave_id: ''
  });

  useEffect(() => {
    fetchSettings();
    fetchLeaveTypes();
    fetchPolicies();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await client.get('/settings/company');
      if (res.data) setFormData(prev => ({ ...prev, ...res.data }));
    } catch (e) {}
  };

  const fetchLeaveTypes = async () => {
    try { const res = await client.get('/leaves/types'); setLeaveTypes(res.data); } catch (e) {}
  };

  const fetchPolicies = async () => {
    try { const res = await client.get('/settings/policies'); setPolicies(res.data); } catch (e) {}
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await client.put('/settings/company', formData);
      toast.success('Company Info Saved!');
    } catch (error) { toast.error('Save failed'); }
    setLoading(false);
  };

  const handleAddPolicy = async (e) => {
    e.preventDefault();
    try {
      await client.post('/settings/policies', policyForm);
      toast.success('New Policy Rule Added!');
      setPolicyForm({ effective_from: '', late_calc_method: 'monthly', late_penalty_type: 'salary', deduct_leave_id: '' });
      fetchPolicies();
    } catch (error) { toast.error(error.response?.data?.message || 'Failed'); }
  };

  const deletePolicy = async (id) => {
    if(!confirm('Delete this rule?')) return;
    try { await client.delete(`/settings/policies/${id}`); fetchPolicies(); } catch(e){}
  };

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">System Configuration</h2>

      <div className="flex border-b mb-6 bg-white rounded-t-xl shadow-sm">
        <button onClick={() => setActiveTab('company')} className={`flex-1 px-6 py-4 font-medium flex items-center justify-center gap-2 ${activeTab === 'company' ? 'border-b-4 border-blue-600 text-blue-600 bg-blue-50' : 'text-gray-500'}`}>
          <Building size={18}/> General & Policy
        </button>
        <button onClick={() => setActiveTab('shift')} className={`flex-1 px-6 py-4 font-medium flex items-center justify-center gap-2 ${activeTab === 'shift' ? 'border-b-4 border-blue-600 text-blue-600 bg-blue-50' : 'text-gray-500'}`}>
          <Clock size={18}/> Shift & Rules
        </button>
      </div>

      {activeTab === 'company' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* LEFT: Company Info */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold mb-4 text-gray-800 border-b pb-2">Company Details</h3>
            <form onSubmit={handleCompanySubmit}>
              <Input label="Company Name" value={formData.company_name} onChange={(e) => setFormData({...formData, company_name: e.target.value})} required />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                <Input label="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4 mt-2">
                 <Input label="Currency" value={formData.currency_symbol} onChange={(e) => setFormData({...formData, currency_symbol: e.target.value})} />
                 <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Weekend</label>
                    <select className="w-full px-3 py-2 border rounded-lg" value={formData.weekend} onChange={(e) => setFormData({...formData, weekend: e.target.value})}>
                      <option value="Friday">Friday Only</option>
                      <option value="Friday,Saturday">Friday & Saturday</option>
                    </select>
                 </div>
              </div>
              <div className="mt-6"><Button text="Save General Settings" type="submit" fullWidth loading={loading} /></div>
            </form>
          </div>

          {/* RIGHT: Late Policy History */}
          <div className="space-y-6">
              
              {/* Add New Rule Form */}
              <div className="bg-red-50 p-6 rounded-xl border border-red-100">
                <h3 className="text-sm font-bold text-red-800 uppercase mb-3 flex items-center gap-2">
                    <Plus size={16}/> Add New Late Policy Rule
                </h3>
                <form onSubmit={handleAddPolicy} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-600 mb-1">Effective From *</label>
                            <input type="date" required className="w-full border rounded px-2 py-1 text-sm"
                                value={policyForm.effective_from} onChange={e => setPolicyForm({...policyForm, effective_from: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-600 mb-1">Calculation Method</label>
                            <select className="w-full border rounded px-2 py-1 text-sm bg-white"
                                value={policyForm.late_calc_method} onChange={e => setPolicyForm({...policyForm, late_calc_method: e.target.value})}>
                                <option value="monthly">Monthly Total (Cumulative)</option>
                                <option value="consecutive">Consecutive 3 Days</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-600 mb-1">Penalty Type</label>
                            <select className="w-full border rounded px-2 py-1 text-sm bg-white"
                                value={policyForm.late_penalty_type} onChange={e => setPolicyForm({...policyForm, late_penalty_type: e.target.value})}>
                                <option value="salary">Deduct Salary</option>
                                <option value="leave">Deduct Leave</option>
                            </select>
                        </div>
                        {policyForm.late_penalty_type === 'leave' && (
                            <div>
                                <label className="block text-[10px] font-bold text-gray-600 mb-1">Leave Type</label>
                                <select className="w-full border rounded px-2 py-1 text-sm bg-white"
                                    value={policyForm.deduct_leave_id} onChange={e => setPolicyForm({...policyForm, deduct_leave_id: e.target.value})}>
                                    <option value="">Select...</option>
                                    {leaveTypes.map(lt => <option key={lt.id} value={lt.id}>{lt.name}</option>)}
                                </select>
                            </div>
                        )}
                    </div>
                    <Button text="Add Rule" type="submit" size="sm" className="w-full mt-2"/>
                </form>
              </div>

              {/* Policy History List */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold mb-4 text-gray-800 border-b pb-2 flex items-center gap-2">
                    <AlertTriangle size={18} className="text-orange-500"/> Policy History
                </h3>
                {policies.length === 0 ? <p className="text-sm text-gray-400">No active rules. System will not deduct for late.</p> : (
                    <div className="space-y-3">
                        {policies.map(p => (
                            <div key={p.id} className="flex justify-between items-center p-3 bg-gray-50 border rounded-lg text-sm">
                                <div>
                                    <p className="font-bold text-gray-800">Effective: {new Date(p.effective_from).toLocaleDateString()}</p>
                                    <p className="text-xs text-gray-600">
                                        Mode: <span className="uppercase font-bold">{p.calc_method}</span> • 
                                        Penalty: <span className="text-red-600">{p.penalty_type === 'salary' ? 'Salary Cut' : 'Leave Cut'}</span>
                                    </p>
                                </div>
                                <button onClick={() => deletePolicy(p.id)} className="text-gray-400 hover:text-red-600">
                                    <Trash2 size={16}/>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
              </div>

          </div>
        </div>
      )}

      {activeTab === 'shift' && <div className="max-w-2xl mx-auto"><ShiftSettingsForm /></div>}
    </div>
  );
};

export default Settings;