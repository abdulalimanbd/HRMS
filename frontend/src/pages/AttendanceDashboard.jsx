import React, { useEffect, useState } from 'react';
import client from '../api/client';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';
import { RefreshCw, Clock, Calendar, RotateCcw } from 'lucide-react';

const AttendanceDashboard = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); 
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // ১. ডাটা লোড করা
  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await client.get(`/attendance/daily?date=${date}`);
      setList(res.data.list);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load attendance data');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAttendance();
  }, [date]);

  // ২. ডিভাইস সিঙ্ক
  const handleDeviceSync = async () => {
    setSyncing(true);
    try {
      const res = await client.post('/device/sync');
      toast.success(res.data.message || 'Device Synced!');
      // সিঙ্ক হওয়ার পর অটোমেটিক রিক্যালকুলেট কল করা ভালো
      await handleRecalculate(true); 
    } catch (error) {
      toast.error('Device Sync Failed!');
    }
    setSyncing(false);
  };

  // ৩. [NEW] রিক্যালকুলেট ফাংশন (পুরনো ডাটা ঠিক করার জন্য)
  const handleRecalculate = async (silent = false) => {
    try {
        const res = await client.post('/attendance/recalculate', { date });
        if (!silent) toast.success(res.data.message);
        fetchAttendance(); // লিস্ট রিফ্রেশ
    } catch (error) {
        if (!silent) toast.error('Recalculation Failed');
    }
  };

  // ৪. ম্যানুয়াল পাঞ্চ
  const handleManualPunch = async (employee_id, type) => {
    const time = prompt(`Enter ${type.toUpperCase()} Time (HH:MM:SS)`, "09:00:00");
    if (time) {
      try {
        await client.post('/attendance/punch', { employee_id, date, time, type });
        toast.success('Updated!');
        fetchAttendance();
      } catch (error) { toast.error('Failed'); }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 min-h-[80vh]">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Clock className="text-blue-600"/> Daily Attendance
            </h2>
            <p className="text-sm text-gray-500">Sync device or manage logs manually.</p>
        </div>
        
        <div className="flex items-center gap-2">
            {/* রি-ক্যালকুলেট বাটন (নতুন) */}
            <Button 
                text="Re-Check Rules" 
                onClick={() => handleRecalculate(false)} 
                variant="outline"
                className="border-orange-200 text-orange-600 hover:bg-orange-50"
                title="Apply Shift Rules again on this date"
            >
                <RotateCcw size={16} className="mr-2"/>
            </Button>

            <Button 
                text={syncing ? "Syncing..." : "Sync Device"} 
                onClick={handleDeviceSync} 
                variant="primary"
                disabled={syncing}
            >
                <RefreshCw size={18} className={`mr-2 ${syncing ? 'animate-spin' : ''}`}/>
            </Button>

            <div className="flex items-center gap-2 bg-gray-100 p-2 rounded-lg border">
                <Calendar size={18} className="text-gray-600"/>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-transparent border-none focus:outline-none text-gray-700 font-medium"/>
            </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-xs uppercase font-bold tracking-wider">
              <th className="p-4 border-b">ID</th>
              <th className="p-4 border-b">Employee Name</th>
              <th className="p-4 border-b text-center">Status</th>
              <th className="p-4 border-b text-center">In Time</th>
              <th className="p-4 border-b text-center">Out Time</th>
              <th className="p-4 border-b text-center">Late (Min)</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
                <tr><td colSpan="6" className="p-8 text-center text-gray-500">Loading...</td></tr>
            ) : list.length === 0 ? (
                <tr><td colSpan="6" className="p-8 text-center text-gray-500">No data found.</td></tr>
            ) : (
                list.map((item) => (
                  <tr key={item.employee_id} className="hover:bg-gray-50 border-b transition">
                    <td className="p-4 font-medium text-blue-600">{item.code}</td>
                    <td className="p-4">
                        <p className="font-semibold text-gray-800">{item.first_name} {item.last_name}</p>
                        <p className="text-[11px] text-gray-500 uppercase">{item.designation}</p>
                    </td>
                    <td className="p-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                            item.status === 'present' ? 'bg-green-100 text-green-700 border-green-200' :
                            item.status === 'late' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                            item.status === 'weekend' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                            'bg-red-100 text-red-700 border-red-200'
                        }`}>
                            {item.status || 'Absent'}
                        </span>
                    </td>
                    <td className="p-4 text-center">
                        {item.in_time ? (
                            <span className="font-mono text-base font-medium text-gray-700 bg-gray-100 px-2 py-1 rounded">{item.in_time.slice(0, 5)}</span>
                        ) : (
                            <button onClick={() => handleManualPunch(item.employee_id, 'in')} className="text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 border border-blue-200">+ In</button>
                        )}
                    </td>
                    <td className="p-4 text-center">
                        {item.out_time ? (
                            <span className="font-mono text-base font-medium text-gray-700 bg-gray-100 px-2 py-1 rounded">{item.out_time.slice(0, 5)}</span>
                        ) : (
                            <button onClick={() => handleManualPunch(item.employee_id, 'out')} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded hover:bg-gray-200 border border-gray-300">+ Out</button>
                        )}
                    </td>
                    <td className="p-4 text-center">
                        {item.late_minutes > 0 ? (
                            <span className="text-red-500 font-bold bg-red-50 px-2 py-1 rounded border border-red-100">{item.late_minutes} m</span>
                        ) : (<span className="text-gray-300">-</span>)}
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

export default AttendanceDashboard;