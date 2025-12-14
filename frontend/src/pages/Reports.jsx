import React, { useState, useEffect } from 'react';
import client from '../api/client';
import Button from '../components/common/Button';
import PrintHeader from '../components/common/PrintHeader';
import { Printer, Filter, FileText, Banknote, Clock } from 'lucide-react';
import { toast } from 'react-toastify';

// হেল্পার: সময় (HH:MM:SS) থেকে মিনিটে কনভার্ট করা
const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(':').map(Number);
    return (h * 60) + m;
};

// হেল্পার: মিনিট থেকে ঘণ্টা:মিনিট স্ট্রিং (e.g., 8h 30m)
const minutesToHrs = (totalMinutes) => {
    const isNegative = totalMinutes < 0;
    const absMinutes = Math.abs(totalMinutes);
    const h = Math.floor(absMinutes / 60);
    const m = absMinutes % 60;
    return `${isNegative ? '-' : ''}${h}h ${m}m`;
};

const Reports = () => {
  const [activeTab, setActiveTab] = useState('attendance');
  const [reportData, setReportData] = useState([]); // Attendance Data
  const [salaryData, setSalaryData] = useState([]); // Salary Data
  const [shiftInfo, setShiftInfo] = useState(null); // Shift info from backend
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);

  // Filters
  const [filters, setFilters] = useState({
    fromDate: new Date().toISOString().slice(0, 8) + '01',
    toDate: new Date().toISOString().split('T')[0],
    employee_id: '',
    fromMonth: new Date().getFullYear() + '-01',
    toMonth: new Date().toISOString().slice(0, 7)
  });

  useEffect(() => {
    client.get('/employees').then(res => setEmployees(res.data));
  }, []);

  const generateReport = async () => {
    setLoading(true);
    setReportData([]);
    setSalaryData([]);
    try {
        if (activeTab === 'attendance') {
            let url = `/reports/attendance?fromDate=${filters.fromDate}&toDate=${filters.toDate}`;
            if (filters.employee_id) url += `&employee_id=${filters.employee_id}`;
            
            const res = await client.get(url);
            setReportData(res.data.data); // List
            setShiftInfo(res.data.shift); // Shift Info
            
            if(res.data.data.length === 0) toast.info('No attendance records found.');
        } else {
            const url = `/reports/salary?fromMonth=${filters.fromMonth}&toMonth=${filters.toMonth}`;
            const res = await client.get(url);
            setSalaryData(res.data);
            if(res.data.length === 0) toast.info('No salary records found.');
        }
    } catch (error) {
        toast.error('Failed to generate report');
    }
    setLoading(false);
  };

  // --- ATTENDANCE SUMMARY CALCULATION ---
  const calculateAttendanceSummary = () => {
    if (!reportData.length || !shiftInfo) return null;

    let totalExpectedMins = 0;
    let totalActualMins = 0;
    let presentDays = 0;

    // স্ট্যান্ডার্ড শিফট ডিউরেশন (যেমন: ৯টা থেকে ৫টা = ৪৮০ মিনিট)
    const shiftStartMins = timeToMinutes(shiftInfo.start);
    const shiftEndMins = timeToMinutes(shiftInfo.end);
    const dailyShiftMins = shiftEndMins - shiftStartMins; 

    reportData.forEach(row => {
        if (row.status === 'present' || row.status === 'late') {
            presentDays++;
            
            // Expected
            totalExpectedMins += dailyShiftMins;

            // Actual (In Time to Out Time)
            if (row.in_time && row.out_time) {
                const inMins = timeToMinutes(row.in_time);
                const outMins = timeToMinutes(row.out_time);
                // যদি আউট টাইম ইন টাইমের চেয়ে ছোট হয় (রাত ১২টার পর), সেটা হ্যান্ডেল করা জটিল, আপাতত সিম্পল বিয়োগ
                let worked = outMins - inMins;
                if (worked > 0) totalActualMins += worked;
            }
        }
    });

    const diffMins = totalActualMins - totalExpectedMins;

    return {
        presentDays,
        totalExpected: minutesToHrs(totalExpectedMins),
        totalActual: minutesToHrs(totalActualMins),
        diff: minutesToHrs(diffMins),
        isDeficit: diffMins < 0
    };
  };

  const summary = activeTab === 'attendance' && filters.employee_id ? calculateAttendanceSummary() : null;

  return (
    <div className="max-w-6xl mx-auto bg-white min-h-screen p-8 shadow-lg print:shadow-none print:w-full print:p-4">
      
      {/* HEADER (No Print) */}
      <div className="flex justify-between items-center mb-6 no-print">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FileText className="text-blue-600"/> System Reports
        </h2>
        <Button text="Print Report" onClick={() => window.print()} variant="outline">
            <Printer size={18} className="mr-2"/>
        </Button>
      </div>

      {/* TABS */}
      <div className="flex border-b mb-6 no-print">
        <button onClick={() => setActiveTab('attendance')} className={`px-6 py-3 font-medium flex items-center gap-2 ${activeTab === 'attendance' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>
            <Clock size={18}/> Attendance Report
        </button>
        <button onClick={() => setActiveTab('salary')} className={`px-6 py-3 font-medium flex items-center gap-2 ${activeTab === 'salary' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>
            <Banknote size={18}/> Salary Summary
        </button>
      </div>

      {/* FILTERS */}
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6 flex flex-wrap gap-4 items-end no-print">
        {activeTab === 'attendance' ? (
            <>
                <div><label className="block text-xs font-bold text-gray-500 mb-1">From Date</label><input type="date" value={filters.fromDate} onChange={e => setFilters({...filters, fromDate: e.target.value})} className="border rounded px-2 py-1 text-sm"/></div>
                <div><label className="block text-xs font-bold text-gray-500 mb-1">To Date</label><input type="date" value={filters.toDate} onChange={e => setFilters({...filters, toDate: e.target.value})} className="border rounded px-2 py-1 text-sm"/></div>
                <div><label className="block text-xs font-bold text-gray-500 mb-1">Employee (For Summary)</label><select value={filters.employee_id} onChange={e => setFilters({...filters, employee_id: e.target.value})} className="border rounded px-2 py-1 text-sm w-48"><option value="">All Employees</option>{employees.map(emp => <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>)}</select></div>
            </>
        ) : (
            <>
                <div><label className="block text-xs font-bold text-gray-500 mb-1">From Month</label><input type="month" value={filters.fromMonth} onChange={e => setFilters({...filters, fromMonth: e.target.value})} className="border rounded px-2 py-1 text-sm"/></div>
                <div><label className="block text-xs font-bold text-gray-500 mb-1">To Month</label><input type="month" value={filters.toMonth} onChange={e => setFilters({...filters, toMonth: e.target.value})} className="border rounded px-2 py-1 text-sm"/></div>
            </>
        )}
        <Button onClick={generateReport} loading={loading}><Filter size={16} className="mr-2"/> Generate</Button>
      </div>

      {/* --- REPORT PRINT VIEW --- */}
      <div className="print:block">
        <PrintHeader title={activeTab === 'attendance' ? 'Attendance Report' : 'Salary Summary Report'} />
        <div className="text-center text-sm text-gray-500 mb-4 pb-2 border-b">
            Range: <span className="font-bold text-black">{activeTab === 'attendance' ? `${filters.fromDate} to ${filters.toDate}` : `${filters.fromMonth} to ${filters.toMonth}`}</span>
        </div>

        {loading ? <p className="text-center py-10">Generating...</p> : (
            <div className="overflow-x-auto">
                
                {/* ATTENDANCE TABLE */}
                {activeTab === 'attendance' && (
                    <>
                        <table className="w-full text-left border-collapse border border-gray-400 text-xs text-black">
                            <thead>
                                <tr className="bg-gray-100 uppercase">
                                    <th className="border p-2">Date</th>
                                    <th className="border p-2">ID</th>
                                    <th className="border p-2">Name</th>
                                    <th className="border p-2 text-center">In Time</th>
                                    <th className="border p-2 text-center">Out Time</th>
                                    <th className="border p-2 text-center">Late</th>
                                    <th className="border p-2 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50">
                                        <td className="border p-2">{new Date(row.date).toLocaleDateString()}</td>
                                        <td className="border p-2">{row.code}</td>
                                        <td className="border p-2">{row.first_name} {row.last_name}</td>
                                        <td className="border p-2 text-center font-mono">{row.in_time ? row.in_time.slice(0,5) : '-'}</td>
                                        <td className="border p-2 text-center font-mono">{row.out_time ? row.out_time.slice(0,5) : '-'}</td>
                                        <td className="border p-2 text-center text-red-600">{row.late_minutes > 0 ? row.late_minutes + 'm' : '-'}</td>
                                        <td className="border p-2 text-center"><span className="uppercase font-bold text-[10px]">{row.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* --- ATTENDANCE SUMMARY (NEW) --- */}
                        {summary && (
                            <div className="mt-8 border border-gray-800 p-0 max-w-lg">
                                <div className="bg-gray-800 text-white font-bold p-2 text-sm uppercase text-center">Work Hour Summary</div>
                                <table className="w-full text-sm">
                                    <tbody>
                                        <tr className="border-b">
                                            <td className="p-2 border-r font-bold">Total Present Days</td>
                                            <td className="p-2 text-right">{summary.presentDays} days</td>
                                        </tr>
                                        <tr className="border-b">
                                            <td className="p-2 border-r font-bold">Standard Office Hours</td>
                                            <td className="p-2 text-right">{summary.totalExpected}</td>
                                        </tr>
                                        <tr className="border-b">
                                            <td className="p-2 border-r font-bold">Actual Worked Hours</td>
                                            <td className="p-2 text-right font-bold">{summary.totalActual}</td>
                                        </tr>
                                        <tr className={`${summary.isDeficit ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'} font-bold`}>
                                            <td className="p-2 border-r uppercase">
                                                {summary.isDeficit ? 'Deficit / Shortage' : 'Overtime / Extra'}
                                            </td>
                                            <td className="p-2 text-right">{summary.diff}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}

                {/* SALARY TABLE */}
                {activeTab === 'salary' && (
                    <table className="w-full text-left border-collapse border border-gray-400 text-xs">
                        <thead>
                            <tr className="bg-gray-100 uppercase">
                                <th className="border p-2">Month</th>
                                <th className="border p-2">ID</th>
                                <th className="border p-2">Name</th>
                                <th className="border p-2 text-right">Gross</th>
                                <th className="border p-2 text-right">Additions</th>
                                <th className="border p-2 text-right">Deductions</th>
                                <th className="border p-2 text-right">Net Pay</th>
                            </tr>
                        </thead>
                        <tbody>
                            {salaryData.map((row, idx) => (
                                <tr key={idx} className="hover:bg-gray-50">
                                    <td className="border p-2 font-bold">{row.month_year}</td>
                                    <td className="border p-2">{row.code}</td>
                                    <td className="border p-2 font-medium">{row.first_name} {row.last_name}</td>
                                    <td className="border p-2 text-right">{Number(row.gross_salary).toLocaleString()}</td>
                                    <td className="border p-2 text-right text-green-700">{Number(row.total_additions).toLocaleString()}</td>
                                    <td className="border p-2 text-right text-red-700">{Number(row.total_deductions).toLocaleString()}</td>
                                    <td className="border p-2 text-right font-bold">{Number(row.net_payable).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        )}
      </div>
    </div>
  );
};

export default Reports;