import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import client from '../api/client';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';
import { ArrowLeft, User, Briefcase, CreditCard, Fingerprint } from 'lucide-react';

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    // Personal
    employee_id: '', first_name: '', last_name: '', email: '', phone: '', address: '',
    // Job & Device
    designation: '', department: '', joining_date: '', basic_salary: '', device_user_id: '',
    // Bank Info
    bank_name: '', bank_branch: '', bank_routing_no: '', bank_account_no: ''
  });

  useEffect(() => {
    if (isEditMode) {
      client.get(`/employees/${id}`)
        .then(res => {
            const data = res.data;
            // ডেট ফরম্যাট ঠিক করা (YYYY-MM-DD)
            if(data.joining_date) data.joining_date = data.joining_date.split('T')[0];
            setFormData(data);
        })
        .catch(() => toast.error('Error loading employee data'));
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditMode) {
        await client.put(`/employees/${id}`, formData);
        toast.success('Employee Updated Successfully!');
      } else {
        await client.post('/employees', formData);
        toast.success('Employee Created Successfully!');
      }
      navigate('/employees');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      
      {/* Header */}
      <div className="flex items-center mb-6">
        <button onClick={() => navigate('/employees')} className="mr-4 text-gray-500 hover:text-blue-600 transition">
            <ArrowLeft />
        </button>
        <h2 className="text-2xl font-bold text-gray-800">
          {isEditMode ? 'Edit Employee Details' : 'Add New Employee'}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* SECTION 1: PERSONAL INFORMATION */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2 border-b pb-2">
                <User size={20} className="text-blue-600"/> Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                        Employee ID {!isEditMode && <span className="text-xs font-normal text-blue-600">(Auto Generated)</span>}
                    </label>
                    <input 
                        name="employee_id" 
                        value={isEditMode ? formData.employee_id : 'Will be generated automatically'} 
                        disabled 
                        className="w-full px-3 py-2 border rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed" 
                    />
                </div>
                <div className="hidden md:block"></div>

                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">First Name *</label>
                    <input name="first_name" value={formData.first_name} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Last Name *</label>
                    <input name="last_name" value={formData.last_name} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Email Address</label>
                    <input name="email" type="email" value={formData.email} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Phone Number</label>
                    <input name="phone" value={formData.phone} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-gray-700 text-sm font-bold mb-2">Address</label>
                    <input name="address" value={formData.address} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
            </div>
        </div>

        {/* SECTION 2: JOB, SALARY & DEVICE INFO */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2 border-b pb-2">
                <Briefcase size={20} className="text-purple-600"/> Job & Device Info
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Department</label>
                    <input name="department" value={formData.department} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Designation</label>
                    <input name="designation" value={formData.designation} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Joining Date</label>
                    <input name="joining_date" type="date" value={formData.joining_date} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Initial Basic/Gross Salary</label>
                    <input name="basic_salary" type="number" value={formData.basic_salary} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                
                {/* ZKTeco Device Mapping */}
                <div className="md:col-span-2 bg-blue-50 p-4 rounded-lg border border-blue-100 mt-2">
                    <label className="block text-blue-800 text-sm font-bold mb-2 flex items-center gap-2">
                        <Fingerprint size={18}/> ZKTeco Device User ID
                    </label>
                    <input 
                        name="device_user_id" 
                        type="number"
                        placeholder="e.g. 10 (ID shown in machine)" 
                        value={formData.device_user_id} 
                        onChange={handleChange} 
                        className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500 bg-white" 
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        * Enter the exact User ID (Number) registered in the fingerprint machine for this employee.
                    </p>
                </div>
            </div>
        </div>

        {/* SECTION 3: BANK INFORMATION */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2 border-b pb-2">
                <CreditCard size={20} className="text-green-600"/> Bank Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Bank Name</label>
                    <input name="bank_name" placeholder="e.g. Dutch Bangla Bank" value={formData.bank_name} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Branch Name</label>
                    <input name="bank_branch" placeholder="e.g. Gulshan Branch" value={formData.bank_branch} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Account Number</label>
                    <input name="bank_account_no" type="number" placeholder="1234567890" value={formData.bank_account_no} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Routing Number</label>
                    <input name="bank_routing_no" value={formData.bank_routing_no} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-blue-500" />
                </div>
            </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4">
            <Button text="Cancel" variant="outline" onClick={() => navigate('/employees')} />
            <Button text={isEditMode ? "Update Employee" : "Create Employee"} type="submit" />
        </div>

      </form>
    </div>
  );
};

export default EmployeeForm;