import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Button from '../components/common/Button';
import ActionButtons from '../components/common/ActionButtons';
import { Plus } from 'lucide-react';
import { toast } from 'react-toastify';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const navigate = useNavigate();

  // ডাটা লোড করা
  const fetchEmployees = async () => {
    try {
      const res = await client.get('/employees');
      setEmployees(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // ডিলিট ফাংশন
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await client.delete(`/employees/${id}`);
        toast.success('Employee Deleted');
        fetchEmployees();
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Employee List</h2>
        <Button 
          text="Add New Employee" 
          onClick={() => navigate('/employees/add')} 
          variant="primary"
        >
          <Plus size={18} className="mr-2" />
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm uppercase">
              <th className="p-4 border-b">ID</th>
              <th className="p-4 border-b">Name</th>
              <th className="p-4 border-b">Designation</th>
              <th className="p-4 border-b">Department</th>
              <th className="p-4 border-b">Phone</th>
              <th className="p-4 border-b text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-4 text-center text-gray-500">No employees found. Add one!</td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-gray-50 transition border-b last:border-0">
                  <td className="p-4 font-medium text-blue-600">{emp.employee_id}</td>
                  <td className="p-4 font-semibold text-gray-800">{emp.first_name} {emp.last_name}</td>
                  <td className="p-4 text-gray-600">{emp.designation}</td>
                  <td className="p-4 text-gray-600">{emp.department}</td>
                  <td className="p-4 text-gray-600">{emp.phone}</td>
                  <td className="p-4 flex justify-center">
                    <ActionButtons 
                      onView={() => navigate(`/employees/view/${emp.id}`)}
                      onEdit={() => navigate(`/employees/edit/${emp.id}`)}
                      onDelete={() => handleDelete(emp.id)}
                    />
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

export default EmployeeList;