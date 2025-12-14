import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import Button from '../components/common/Button';
import { Printer, ArrowLeft } from 'lucide-react';

const numberToWords = (number) => {
  const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  if (number === 0) return 'Zero';
  const convert = (n) => {
    if (n < 10) return units[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + units[n % 10] : '');
    if (n < 1000) return units[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + convert(n % 100) : '');
    if (n < 100000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + convert(n % 1000) : '');
    return convert(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + convert(n % 10000000) : '');
  };
  return convert(Math.round(number)) + ' Taka Only';
};

const Payslip = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    client.get(`/payroll/item/${id}`).then(res => setData(res.data));
  }, [id]);

  if (!data) return <div className="text-center mt-20">Loading Payslip...</div>;

  const { slip, company } = data;

  let breakdown = [];
  try { breakdown = typeof slip.salary_breakdown === 'string' ? JSON.parse(slip.salary_breakdown) : slip.salary_breakdown || []; } catch (e) {}

  let basicAmount = Number(slip.gross_salary); 
  const basicItem = breakdown.find(b => b.name.toLowerCase().includes('basic'));
  if (basicItem) basicAmount = Number(basicItem.amount);

  const earnings = breakdown.filter(b => b.type === 'earning' && !b.name.toLowerCase().includes('basic'));
  const deductions = breakdown.filter(b => b.type === 'deduction');

  const totalEarnings = basicAmount + earnings.reduce((s, i) => s + Number(i.amount), 0);
  const totalDeductions = deductions.reduce((s, i) => s + Number(i.amount), 0);
  const netPayable = Number(slip.net_payable);

  return (
    <div className="min-h-screen bg-gray-100 p-8 print:p-0 print:bg-white">
      <style>{`
        @media print {
          @page { size: portrait; margin: 15mm; }
          .no-print { display: none !important; }
          body { -webkit-print-color-adjust: exact; }
          .bg-header { background-color: #f0f0f0 !important; color: #000 !important; }
        }
      `}</style>

      <div className="max-w-[210mm] mx-auto mb-6 flex justify-between no-print">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-600 hover:text-black"><ArrowLeft className="mr-1"/> Back</button>
        <Button text="Print PDF" onClick={() => window.print()}><Printer size={18} className="mr-2"/></Button>
      </div>

      <div className="max-w-[210mm] mx-auto bg-white p-10 shadow-lg border border-gray-300 print:border-none print:shadow-none">
        
        {/* HEADER */}
        <div className="text-center border-b-2 border-black pb-4 mb-6">
            <h1 className="text-3xl font-bold uppercase">{company?.company_name}</h1>
            <p className="text-sm mt-1">{company?.address}</p>
            <h2 className="text-lg font-bold mt-4 uppercase border px-4 py-1 inline-block bg-gray-100 bg-header">
                Payslip: {new Date(slip.month_year).toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h2>
        </div>

        {/* EMPLOYEE INFO (LEFT ALIGNED) */}
        <div className="mb-8 p-4 border border-gray-400">
            <div className="grid grid-cols-2 gap-y-2 text-sm">
                <div className="flex"><span className="font-bold w-32">Employee Name</span> <span>: {slip.first_name} {slip.last_name}</span></div>
                <div className="flex"><span className="font-bold w-32">Designation</span> <span>: {slip.designation}</span></div>
                <div className="flex"><span className="font-bold w-32">Employee ID</span> <span>: {slip.code}</span></div>
                <div className="flex"><span className="font-bold w-32">Department</span> <span>: {slip.department || 'N/A'}</span></div>
                <div className="flex"><span className="font-bold w-32">Joining Date</span> <span>: {new Date(slip.joining_date).toLocaleDateString()}</span></div>
                <div className="flex"><span className="font-bold w-32">Bank Account</span> <span>: {slip.bank_account_no || 'Cash'}</span></div>
            </div>
        </div>

        {/* SALARY TABLE */}
        <div className="flex border border-black mb-0">
            {/* EARNINGS */}
            <div className="flex-1 border-r border-black">
                <div className="bg-gray-200 bg-header p-2 font-bold text-center border-b border-black uppercase text-sm">Earnings</div>
                <div className="p-4 space-y-2 text-sm">
                    <div className="flex justify-between"><span>Basic Salary</span> <span>{basicAmount.toLocaleString()}</span></div>
                    {earnings.map((e, i) => (
                        <div key={i} className="flex justify-between"><span>{e.name}</span> <span>{Number(e.amount).toLocaleString()}</span></div>
                    ))}
                </div>
            </div>
            {/* DEDUCTIONS */}
            <div className="flex-1">
                <div className="bg-gray-200 bg-header p-2 font-bold text-center border-b border-black uppercase text-sm">Deductions</div>
                <div className="p-4 space-y-2 text-sm">
                    {deductions.map((d, i) => (
                        <div key={i} className="flex justify-between"><span>{d.name}</span> <span>{Number(d.amount).toLocaleString()}</span></div>
                    ))}
                    {deductions.length === 0 && <p className="text-center italic text-gray-400">No Deductions</p>}
                </div>
            </div>
        </div>

        {/* TOTALS */}
        <div className="flex border border-black border-t-0 mb-6 font-bold text-sm bg-gray-100 bg-header">
            <div className="flex-1 border-r border-black p-2 flex justify-between">
                <span>Total Earnings</span> <span>{totalEarnings.toLocaleString()}</span>
            </div>
            <div className="flex-1 p-2 flex justify-between">
                <span>Total Deductions</span> <span>{totalDeductions.toLocaleString()}</span>
            </div>
        </div>

        {/* NET PAY */}
        <div className="border border-black p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
                <span className="font-bold uppercase text-lg">Net Payable</span>
                <span className="font-bold text-2xl font-mono">৳ {netPayable.toLocaleString()}</span>
            </div>
            <div className="text-sm border-t border-gray-400 pt-2">
                <strong>In Words:</strong> {numberToWords(netPayable)}
            </div>
        </div>

        {/* SIGNATURES */}
        <div className="flex justify-between text-center text-sm font-bold mt-20 pt-8">
            <div><div className="border-t border-black w-40 mx-auto mb-2"></div>Employee Signature</div>
            <div><div className="border-t border-black w-40 mx-auto mb-2"></div>Director / HR</div>
        </div>

      </div>
    </div>
  );
};

export default Payslip;