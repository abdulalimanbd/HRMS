import React, { useEffect, useState } from 'react';
import client from '../api/client';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { toast } from 'react-toastify';
import { Check, X, Plus, Clock } from 'lucide-react';

const LeaveManagement = () => {
  const [leaves, setLeaves] = useState([]);
  const [showModal, setShowModal] = useState(false); // আবেদন ফর্ম দেখানোর জন্য
  
  // ফর্মের জন্য স্টেট
  const [employees, setEmployees] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [formData, setFormData] = useState({
    employee_id: '',
    leave_type_id: '',
    start_date: '',
    end_date: '',
    reason: ''
  });

  // ডাটা লোড করা
  useEffect(() => {
    fetchLeaves();
    fetchHelpers(); // এমপ্লয়ি লিস্ট এবং লিভ টাইপ আনবে
  }, []);

  const fetchLeaves = async () => {
    const res = await client.get('/leaves');
    setLeaves(res.data);
  };

  const fetchHelpers = async () => {
    const empRes = await client.get('/employees');
    const typeRes = await client.get('/leaves/types');
    setEmployees(empRes.data);
    setLeaveTypes(typeRes.data);
  };

  // স্ট্যাটাস আপডেট (Approve/Reject)
  const handleStatus = async (id, status) => {
    if(!window.confirm(`Mark this leave as ${status}?`)) return;
    try {
      await client.put(`/leaves/${id}/status`, { status });
      toast.success(`Leave ${status}`);
      fetchLeaves();
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  // আবেদন সাবমিট করা
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await client.post('/leaves/apply', formData);
      toast.success('Leave Applied Successfully!');
      setShowModal(false);
      fetchLeaves();
      setFormData({ employee_id: '', leave_type_id: '', start_date: '', end_date: '', reason: '' });
    } catch (error) {
      toast.error('Failed to apply');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Leave Applications</h2>
            <div className="flex gap-3">
                {/* সেটিংস বাটন */}
                <Button text="Settings" variant="outline" onClick={() => window.location.href='/leaves/settings'}>
                    Manage Types
                </Button>
                {/* অ্যাপ্লাই বাটন */}
                <Button text="Apply for Leave" onClick={() => setShowModal(true)}>
                    <Plus size={18} className="mr-2" />
                </Button>
            </div>
        </div>

      {/* টেবিল */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm uppercase">
              <th className="p-4 border-b">Employee</th>
              <th className="p-4 border-b">Type</th>
              <th className="p-4 border-b">Dates</th>
              <th className="p-4 border-b">Reason</th>
              <th className="p-4 border-b text-center">Status</th>
              <th className="p-4 border-b text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((leave) => (
              <tr key={leave.id} className="hover:bg-gray-50 border-b">
                <td className="p-4">
                  <p className="font-semibold text-gray-800">{leave.first_name} {leave.last_name}</p>
                  <p className="text-xs text-blue-600">{leave.emp_code}</p>
                </td>
                <td className="p-4 text-gray-600">{leave.type_name}</td>
                <td className="p-4 text-sm">
                  {new Date(leave.start_date).toLocaleDateString()} <br/> to <br/>
                  {new Date(leave.end_date).toLocaleDateString()} <br/>
                  <span className="font-bold">({leave.days_count} days)</span>
                </td>
                <td className="p-4 text-gray-500 italic text-sm">{leave.reason}</td>
                
                <td className="p-4 text-center">
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                    leave.status === 'approved' ? 'bg-green-100 text-green-700' :
                    leave.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {leave.status}
                  </span>
                </td>

                <td className="p-4 text-center">
                  {leave.status === 'pending' && (
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleStatus(leave.id, 'approved')} className="p-2 bg-green-50 text-green-600 rounded hover:bg-green-200" title="Approve">
                        <Check size={18} />
                      </button>
                      <button onClick={() => handleStatus(leave.id, 'rejected')} className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-200" title="Reject">
                        <X size={18} />
                      </button>
                    </div>
                  )}
                  {leave.status !== 'pending' && <span className="text-gray-400 text-xs">No Action</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* মডাল (Popup Form) */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-lg">
            <h3 className="text-xl font-bold mb-4">New Leave Application</h3>
            <form onSubmit={handleSubmit}>
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Select Employee</label>
                <select 
                  className="w-full border rounded px-3 py-2" 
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

              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Leave Type</label>
                <select 
                  className="w-full border rounded px-3 py-2"
                  value={formData.leave_type_id}
                  onChange={e => setFormData({...formData, leave_type_id: e.target.value})}
                  required
                >
                  <option value="">-- Choose Type --</option>
                  {leaveTypes.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.max_days_per_year} days/yr)</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="From Date" type="date" required 
                  value={formData.start_date} onChange={e => setFormData({...formData, start_date: e.target.value})}
                />
                <Input 
                  label="To Date" type="date" required 
                  value={formData.end_date} onChange={e => setFormData({...formData, end_date: e.target.value})}
                />
              </div>

              <Input 
                label="Reason" placeholder="Sick, Vacation..." 
                value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})}
              />

              <div className="flex gap-4 mt-6">
                <Button text="Cancel" variant="outline" onClick={() => setShowModal(false)} fullWidth />
                <Button text="Submit Application" type="submit" fullWidth />
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveManagement;