import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Button from '../components/common/Button';
import ActionButtons from '../components/common/ActionButtons';
import { Plus, Banknote } from 'lucide-react';

const SalaryList = () => {
  const [list, setList] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await client.get('/payroll/salaries');
      setList(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-xl font-bold text-gray-800">Salary Overview</h2>
            <p className="text-sm text-gray-500">List of all employee salary structures</p>
        </div>
        
        {/* অ্যাড বাটন */}
        <Button text="Setup Salary" onClick={() => navigate('/payroll/structure')}>
          <Plus size={18} className="mr-2" />
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm uppercase">
              <th className="p-4 border-b">ID & Name</th>
              <th className="p-4 border-b">Designation</th>
              <th className="p-4 border-b text-right">Gross Salary</th>
              <th className="p-4 border-b text-center">Effective From</th>
              <th className="p-4 border-b text-center">Status</th>
              <th className="p-4 border-b text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {list.map((emp) => (
              <tr key={emp.employee_id} className="hover:bg-gray-50 border-b">
                <td className="p-4">
                    <p className="font-bold text-gray-800">{emp.first_name} {emp.last_name}</p>
                    <p className="text-xs text-blue-600 font-mono">{emp.code}</p>
                </td>
                <td className="p-4 text-gray-600">{emp.designation || '-'}</td>
                <td className="p-4 text-right font-mono font-bold text-gray-800">
                    {emp.gross_salary ? `৳ ${Number(emp.gross_salary).toLocaleString()}` : '-'}
                </td>
                <td className="p-4 text-center text-sm">
                    {emp.effective_from ? new Date(emp.effective_from).toLocaleDateString() : '-'}
                </td>
                <td className="p-4 text-center">
                    {emp.gross_salary ? (
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">SET</span>
                    ) : (
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">NOT SET</span>
                    )}
                </td>
                <td className="p-4 flex justify-center">
                    <ActionButtons 
                        onEdit={() => navigate(`/payroll/structure?emp=${emp.employee_id}`)}
                    />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SalaryList;