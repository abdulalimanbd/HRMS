import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import PrintHeader from '../components/common/PrintHeader';
import { Printer, ArrowLeft, CheckCircle, Lock, FileText } from 'lucide-react';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';

const PayrunSheet = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // ডাইনামিক কলামের নাম রাখার জন্য স্টেট
  const [earningCols, setEarningCols] = useState([]);
  const [deductionCols, setDeductionCols] = useState([]);

  useEffect(() => {
    fetchSheet();
  }, [id]);

  const fetchSheet = async () => {
    try {
      const res = await client.get(`/payroll/history/${id}`);
      processDynamicColumns(res.data.items);
      setData(res.data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  // --- ১. কলাম নির্ধারণের লজিক ---
  const processDynamicColumns = (items) => {
    const earningsSet = new Set();
    const deductionsSet = new Set();

    items.forEach(item => {
      let breakdown = [];
      try {
        breakdown = typeof item.salary_breakdown === 'string' ? JSON.parse(item.salary_breakdown) : item.salary_breakdown;
      } catch (e) { breakdown = []; }
      if (!Array.isArray(breakdown)) breakdown = [];

      breakdown.forEach(comp => {
        const name = comp.name;
        const lowerName = name.toLowerCase();

        // ফিক্সড কলামগুলো বাদ দিচ্ছি
        if (
            lowerName.includes('basic') || 
            lowerName.includes('overtime') || lowerName.includes('weekend') || lowerName.includes('holiday') || 
            lowerName.includes('loan') || lowerName.includes('advance') || 
            (lowerName.includes('late') && lowerName.includes('penalty'))
        ) {
          return; 
        }

        if (comp.type === 'earning') earningsSet.add(name);
        else deductionsSet.add(name);
      });
    });

    setEarningCols(Array.from(earningsSet));
    setDeductionCols(Array.from(deductionsSet));
  };

  // --- ২. স্ট্যাটাস আপডেট ---
  const handleMarkPaid = async () => {
    if (!confirm('Confirm Finalize & Mark as Paid? This cannot be undone.')) return;
    try {
      await client.put(`/payroll/${id}/status`, { status: 'paid' });
      toast.success('Salary Sheet Finalized & Paid! 💰');
      fetchSheet();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div className="text-center mt-20 font-bold text-gray-500">Generating Report...</div>;
  if (!data) return <div className="text-center mt-20 text-red-500">No Data Found</div>;

  const { payrun, items } = data;

  // --- ৩. রো প্রসেসিং ও ক্যালকুলেশন ---
  const processRow = (item) => {
    let breakdown = [];
    try { breakdown = typeof item.salary_breakdown === 'string' ? JSON.parse(item.salary_breakdown) : item.salary_breakdown; } catch (e) { breakdown = []; }
    if (!Array.isArray(breakdown)) breakdown = [];

    let basic = 0;
    let overtime = 0;
    let advance = 0;
    let latePenalty = 0;
    
    const dynamicValues = {}; 
    [...earningCols, ...deductionCols].forEach(col => dynamicValues[col] = 0);

    let totalEarnings = 0; 
    let totalDeductions = 0; 

    breakdown.forEach(comp => {
        const amt = Number(comp.amount || 0);
        const name = comp.name;
        const lowerName = name.toLowerCase();

        if (comp.type === 'earning') {
            if (lowerName.includes('basic')) {
                basic = amt;
            } else if (lowerName.includes('overtime') || lowerName.includes('weekend') || lowerName.includes('holiday')) {
                overtime = amt;
            } else {
                if (earningCols.includes(name)) {
                    dynamicValues[name] = amt;
                    totalEarnings += amt;
                }
            }
        } else {
            // Deductions
            if (lowerName.includes('loan') || lowerName.includes('advance')) {
                advance = amt;
            } else if (lowerName.includes('late') && lowerName.includes('penalty')) {
                latePenalty = amt;
            } else {
                if (deductionCols.includes(name)) {
                    dynamicValues[name] = amt;
                    totalDeductions += amt;
                }
            }
        }
    });

    // সূত্র ১: Gross = Basic + Additions - Deductions
    const gross = (basic + totalEarnings) - totalDeductions;

    // সূত্র ২: Net = Gross - Advance - Late Penalty + Overtime
    const net = gross - advance - latePenalty + overtime;

    return { basic, overtime, advance, latePenalty, dynamicValues, gross, net };
  };

  // --- ৪. ফুটার টোটাল ---
  const totals = { basic: 0, overtime: 0, advance: 0, latePenalty: 0, gross: 0, net: 0, dynamic: {} };
  [...earningCols, ...deductionCols].forEach(col => totals.dynamic[col] = 0);

  items.forEach(item => {
      const p = processRow(item);
      totals.basic += p.basic;
      totals.overtime += p.overtime;
      totals.advance += p.advance;
      totals.latePenalty += p.latePenalty;
      totals.gross += p.gross;
      totals.net += p.net;
      Object.keys(p.dynamicValues).forEach(key => totals.dynamic[key] += p.dynamicValues[key]);
  });

  return (
    <div className="w-full bg-white min-h-screen p-4 print:p-0">
      
      {/* CSS for Professional Print */}
      <style>{`
        @media print {
          @page { size: landscape; margin: 10mm; }
          body { -webkit-print-color-adjust: exact; }
          .no-print { display: none !important; }
          table { width: 100%; font-size: 9px; border-collapse: collapse; }
          th, td { border: 1px solid #000 !important; padding: 3px 5px; }
          .bg-header { background-color: #f0f0f0 !important; font-weight: bold; }
          .bg-total { background-color: #e0e0e0 !important; font-weight: bold; }
          
          /* Hide the slip column in print */
          .slip-col { display: none !important; }
        }
      `}</style>

      {/* Action Bar */}
      <div className="flex justify-between items-center mb-6 no-print max-w-[1500px] mx-auto">
        <button onClick={() => navigate('/payroll/generate')} className="flex items-center text-gray-600 hover:text-black">
            <ArrowLeft className="mr-1"/> Back to List
        </button>
        <div className="flex gap-2">
            {payrun.status === 'draft' && (
                <Button onClick={handleMarkPaid} className="bg-black hover:bg-gray-800 text-white">
                    <CheckCircle size={16} className="mr-2"/> Finalize & Pay
                </Button>
            )}
            {payrun.status === 'paid' && (
                <div className="flex items-center px-3 py-1 bg-gray-200 text-gray-800 rounded text-xs font-bold uppercase border border-gray-400">
                    <Lock size={14} className="mr-1"/> Paid
                </div>
            )}
            <Button text="Print Report" onClick={() => window.print()} variant="outline">
                <Printer size={16} className="mr-2"/>
            </Button>
        </div>
      </div>

      <PrintHeader title={`MONTHLY SALARY SHEET - ${payrun.month_year}`} />
      
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left border-collapse border border-gray-400 text-xs text-black">
            <thead>
                <tr className="bg-gray-100 uppercase font-bold text-center tracking-tight text-[10px] bg-header">
                    {/* Slip Column (Screen only) */}
                    <th className="border border-gray-400 p-1 w-8 slip-col" rowSpan="2">Slip</th>
                    
                    {/* SL Column (Both screen and print) */}
                    <th className="border border-gray-400 p-1 w-8" rowSpan="2">SL</th>
                    
                    <th className="border border-gray-400 p-1 text-left min-w-[150px]" rowSpan="2">Employee Name & ID</th>
                    <th className="border border-gray-400 p-1" rowSpan="2">Basic</th>
                    
                    {/* Additions */}
                    {earningCols.length > 0 && <th className="border border-gray-400 p-1" colSpan={earningCols.length}>Additions</th>}
                    
                    {/* Deductions */}
                    {deductionCols.length > 0 && <th className="border border-gray-400 p-1" colSpan={deductionCols.length}>Deductions</th>}

                    <th className="border border-gray-400 p-1 bg-gray-200" rowSpan="2">Gross Salary</th>
                    
                    {/* Adjustments */}
                    <th className="border border-gray-400 p-1" rowSpan="2">Adv/Loan (-)</th>
                    <th className="border border-gray-400 p-1" rowSpan="2">Late Fine (-)</th>
                    <th className="border border-gray-400 p-1" rowSpan="2">Overtime (+)</th>
                    
                    <th className="border border-gray-400 p-1 bg-gray-300" rowSpan="2">Net Pay</th>
                    <th className="border border-gray-400 p-1 w-20" rowSpan="2">Sign</th>
                </tr>
                <tr className="bg-gray-50 uppercase font-bold text-center text-[9px] bg-header">
                    {earningCols.map(col => <th key={col} className="border border-gray-400 p-1 min-w-[50px]">{col}</th>)}
                    {deductionCols.map(col => <th key={col} className="border border-gray-400 p-1 min-w-[50px]">{col}</th>)}
                </tr>
            </thead>
            <tbody>
                {items.map((item, index) => {
                    const row = processRow(item);
                    return (
                        <tr key={item.id} className="text-right hover:bg-gray-50">
                            {/* Slip Column (Screen only) */}
                            <td className="border border-gray-400 p-1 text-center slip-col">
                                <button 
                                    onClick={() => navigate(`/payroll/payslip/${item.id}`)} 
                                    className="text-blue-600 hover:text-blue-800 p-1 no-print" 
                                    title="View Individual Payslip"
                                >
                                    <FileText size={16}/>
                                </button>
                            </td>
                            
                            {/* SL Column (Both screen and print) */}
                            <td className="border border-gray-400 p-1 text-center">{index + 1}</td>

                            <td className="border border-gray-400 p-1 text-left">
                                <span className="font-bold block">{item.first_name} {item.last_name}</span>
                                <span className="text-[10px] block">{item.designation} ({item.code})</span>
                            </td>
                            
                            <td className="border border-gray-400 p-1 font-mono">{row.basic.toLocaleString()}</td>

                            {/* Dynamics */}
                            {earningCols.map(col => <td key={col} className="border border-gray-400 p-1 text-gray-600">{row.dynamicValues[col] > 0 ? row.dynamicValues[col].toLocaleString() : '-'}</td>)}
                            {deductionCols.map(col => <td key={col} className="border border-gray-400 p-1 text-gray-600">{row.dynamicValues[col] > 0 ? row.dynamicValues[col].toLocaleString() : '-'}</td>)}

                            {/* Gross */}
                            <td className="border border-gray-400 p-1 font-bold bg-gray-100">
                                {row.gross.toLocaleString()}
                            </td>

                            {/* Adjustments */}
                            <td className="border border-gray-400 p-1 text-red-700">{row.advance > 0 ? row.advance.toLocaleString() : '-'}</td>
                            <td className="border border-gray-400 p-1 text-red-700">{row.latePenalty > 0 ? row.latePenalty.toLocaleString() : '-'}</td>
                            <td className="border border-gray-400 p-1 text-green-800">{row.overtime > 0 ? row.overtime.toLocaleString() : '-'}</td>

                            {/* Net */}
                            <td className="border border-gray-400 p-1 font-bold bg-gray-200 border-l-2 border-gray-500">
                                {row.net.toLocaleString()}
                            </td>
                            <td className="border border-gray-400 p-1"></td>
                        </tr>
                    );
                })}
            </tbody>
            {/* FOOTER - Fixed colSpan calculation */}
            <tfoot>
                <tr className="bg-gray-200 font-bold text-right text-[10px] bg-total">
                    {/* Screen view: Start from slip column */}
                    <td className="border border-gray-400 p-1 slip-col"></td>
                    
                    {/* Print view: Start from SL column */}
                    <td className="border border-gray-400 p-1 text-center slip-col-print" style={{ display: 'none' }}></td>
                    
                    <td colSpan="2" className="border border-gray-400 p-1 text-center">GRAND TOTAL</td>
                    <td className="border border-gray-400 p-1">{totals.basic.toLocaleString()}</td>
                    
                    {earningCols.map(col => <td key={col} className="border border-gray-400 p-1">{totals.dynamic[col].toLocaleString()}</td>)}
                    {deductionCols.map(col => <td key={col} className="border border-gray-400 p-1">{totals.dynamic[col].toLocaleString()}</td>)}

                    <td className="border border-gray-400 p-1">{totals.gross.toLocaleString()}</td>
                    <td className="border border-gray-400 p-1">{totals.advance.toLocaleString()}</td>
                    <td className="border border-gray-400 p-1">{totals.latePenalty.toLocaleString()}</td>
                    <td className="border border-gray-400 p-1">{totals.overtime.toLocaleString()}</td>
                    <td className="border border-gray-400 p-1 bg-gray-300 border-black text-xs">{totals.net.toLocaleString()}</td>
                    <td className="border border-gray-400 p-1"></td>
                </tr>
            </tfoot>
        </table>
      </div>

      <div className="flex justify-between mt-16 pt-8 text-center no-print-break text-[10px] font-bold text-black max-w-[1200px] mx-auto uppercase">
        <div><div className="border-t border-black w-40 mx-auto mb-2"></div>Prepared By</div>
        <div><div className="border-t border-black w-40 mx-auto mb-2"></div>Checked By</div>
        <div><div className="border-t border-black w-40 mx-auto mb-2"></div>Approved By</div>
      </div>
    </div>
  );
};

export default PayrunSheet;