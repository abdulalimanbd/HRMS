import React, { useEffect, useState } from 'react';
import client from '../api/client';
import PrintHeader from '../components/common/PrintHeader';
import { ShieldAlert, RefreshCcw } from 'lucide-react';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await client.get('/audit');
      setLogs(res.data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto bg-white min-h-screen p-8 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <ShieldAlert className="text-blue-600"/> System Audit Logs
        </h2>
        <button onClick={fetchLogs} className="p-2 bg-gray-100 rounded hover:bg-gray-200">
            <RefreshCcw size={18}/>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-gray-800 text-white uppercase text-xs">
                <tr>
                    <th className="p-3">Time</th>
                    <th className="p-3">User</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Module</th>
                    <th className="p-3">Description</th>
                </tr>
            </thead>
            <tbody>
                {loading ? <tr><td colSpan="5" className="p-4 text-center">Loading...</td></tr> : logs.map((log) => (
                    <tr key={log.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 text-gray-500 whitespace-nowrap">
                            {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="p-3 font-bold text-gray-700">{log.user_name || 'System'}</td>
                        <td className="p-3">
                            <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                                log.action === 'CREATE' ? 'bg-green-100 text-green-700' :
                                log.action === 'DELETE' ? 'bg-red-100 text-red-700' :
                                'bg-blue-100 text-blue-700'
                            }`}>
                                {log.action}
                            </span>
                        </td>
                        <td className="p-3 font-bold text-gray-600">{log.module}</td>
                        <td className="p-3 text-gray-800">{log.description}</td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLogs;