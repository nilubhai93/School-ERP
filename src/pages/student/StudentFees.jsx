import React, { useState, useEffect } from 'react';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';

const StudentFees = () => {
    const [feeStructure, setFeeStructure] = useState(null);
    const [feeRecord, setFeeRecord] = useState(null);
    const [payments, setPayments] = useState([]);
    const [totalPaid, setTotalPaid] = useState(0);
    const [studentClass, setStudentClass] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('summary');

    useEffect(() => {
        fetchFeeData();
    }, []);

    const fetchFeeData = async () => {
        try {
            const token = localStorage.getItem('token');

            const response = await fetch(`${API_URL}/api/student/fees`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            console.log('Fee Data:', data);

            if (data.success) {
                setFeeStructure(data.feeStructure);
                setFeeRecord(data.feeRecord);
                setPayments(data.payments || []);
                setTotalPaid(data.totalPaid || 0);
                setStudentClass(data.studentClass || '');
            } else {
                setError(data.message || 'Failed to fetch fee data');
            }
        } catch (err) {
            console.error('Error fetching fee data:', err);
            setError('Failed to fetch fee data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        const numAmount = parseFloat(amount) || 0;
        return `₹${numAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading fee details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
            </div>
        );
    }

    const totalFee = feeRecord
        ? parseFloat(feeRecord.total_amount)
        : (feeStructure ? parseFloat(feeStructure.total_fee || 0) : 0);

    const paidAmount = feeRecord
        ? parseFloat(feeRecord.paid_amount)
        : (parseFloat(totalPaid) || 0);

    const pendingAmount = feeRecord
        ? parseFloat(feeRecord.pending_amount)
        : (totalFee - paidAmount);

    return (

        <div className="space-y-6">
            {/* Header - Gradient Hero */}
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 md:p-8 text-white shadow-xl">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Fee Management</h1>
                        <p className="text-blue-100 mt-1">Track your fee payments and history</p>
                    </div>
                    <div className="px-4 py-2 bg-white/20 backdrop-blur-md rounded-lg border border-white/10 shadow-lg">
                        <span className="text-blue-50 text-xs md:text-sm uppercase tracking-wider font-bold">Class</span>
                        <span className="ml-2 text-xl md:text-2xl font-bold text-white">{studentClass}</span>
                    </div>
                </div>
            </div>

            {/* Fee Summary Cards - Colorful */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-b-4 border-b-blue-500 hover:shadow-lg transition-all transform hover:-translate-y-1">
                    <div className="p-2 flex items-center justify-between">
                        <div>
                            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">Total Annual Fee</p>
                            <p className="text-2xl md:text-3xl font-bold text-gray-800">{formatCurrency(totalFee)}</p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-2xl shadow-sm">
                            💰
                        </div>
                    </div>
                </Card>
                <Card className="border-b-4 border-b-emerald-500 hover:shadow-lg transition-all transform hover:-translate-y-1">
                    <div className="p-2 flex items-center justify-between">
                        <div>
                            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">Amount Paid</p>
                            <p className="text-2xl md:text-3xl font-bold text-emerald-600">{formatCurrency(paidAmount)}</p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-2xl shadow-sm">
                            ✅
                        </div>
                    </div>
                </Card>
                <Card className="border-b-4 border-b-rose-500 hover:shadow-lg transition-all transform hover:-translate-y-1">
                    <div className="p-2 flex items-center justify-between">
                        <div>
                            <p className="text-xs font-bold text-rose-600 uppercase tracking-wider mb-1">Pending Amount</p>
                            <p className="text-2xl md:text-3xl font-bold text-rose-600">{formatCurrency(pendingAmount)}</p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-2xl shadow-sm">
                            ⚠️
                        </div>
                    </div>
                </Card>
            </div>

            {/* Tabs - Pills */}
            <div className="flex p-1 bg-gray-100/80 rounded-xl w-full md:w-fit font-semibold shadow-inner">
                <button
                    onClick={() => setActiveTab('summary')}
                    className={`flex-1 md:flex-none px-6 py-2 rounded-lg transition-all duration-300 ${activeTab === 'summary'
                        ? 'bg-white text-blue-600 shadow-sm scale-100'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                        }`}
                >
                    Fee Breakdown
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`flex-1 md:flex-none px-6 py-2 rounded-lg transition-all duration-300 ${activeTab === 'history'
                        ? 'bg-white text-blue-600 shadow-sm scale-100'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                        }`}
                >
                    Payment History
                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs transition-colors ${activeTab === 'history' ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-600'}`}>
                        {payments.length}
                    </span>
                </button>
            </div>

            {/* Fee Breakdown Tab */}
            {activeTab === 'summary' && (
                <Card variant="elevated" className="overflow-hidden border-t-4 border-t-blue-500">
                    {feeStructure ? (
                        <div className="space-y-6">
                            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                                    📋
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">
                                    Annual Fee Structure
                                </h3>
                            </div>

                            <div className="space-y-0 divide-y divide-gray-100">
                                {Object.entries({
                                    'Tuition Fee': feeStructure.tuition_fee,
                                    'Library Fee': feeStructure.library_fee,
                                    'Sports Fee': feeStructure.sports_fee,
                                    'Lab Fee': feeStructure.lab_fee,
                                    'Exam Fee': feeStructure.exam_fee,
                                    'Transport Fee': feeStructure.transport_fee,
                                    'Hostel Fee': feeStructure.hostel_fee,
                                    'Miscellaneous Fee': feeStructure.misc_fee,
                                }).map(([label, amount]) => (
                                    parseFloat(amount) > 0 && (
                                        <div key={label} className="flex justify-between items-center py-4 px-2 hover:bg-gray-50 transition-colors rounded-lg">
                                            <span className="text-gray-600 font-medium ml-2">{label}</span>
                                            <span className="text-gray-900 font-bold bg-white px-3 py-1 rounded-md border border-gray-100 shadow-sm">{formatCurrency(amount)}</span>
                                        </div>
                                    )
                                ))}

                                {/* Total Fee Row */}
                                <div className="flex justify-between items-center py-4 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 rounded-xl mt-4 border border-blue-100">
                                    <span className="text-lg font-bold text-blue-900">Total Annual Fee</span>
                                    <span className="text-2xl font-bold text-blue-700">{formatCurrency(feeStructure.total_fee)}</span>
                                </div>

                                {/* Payment Status Summary */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-4">
                                    <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                        <span className="text-emerald-800 font-medium">Amount Paid</span>
                                        <span className="text-emerald-700 font-bold text-lg">{formatCurrency(paidAmount)}</span>
                                    </div>
                                    <div className="flex justify-between items-center p-4 bg-rose-50 rounded-xl border border-rose-100">
                                        <span className="text-rose-800 font-medium">Pending Amount</span>
                                        <span className="text-rose-700 font-bold text-lg">{formatCurrency(pendingAmount)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-gray-50 rounded-xl border-dashed border-2 border-gray-200">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-3xl">📭</span>
                            </div>
                            <p className="text-lg font-semibold text-gray-500">Fee structure not configured</p>
                            <p className="text-sm text-gray-400 mt-1">Fee structure for Class {studentClass} has not been set up yet</p>
                        </div>
                    )}
                </Card>
            )}

            {/* Payment History Tab */}
            {activeTab === 'history' && (
                <Card variant="elevated" className="overflow-hidden border-t-4 border-t-emerald-500">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-lg">
                            🕒
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">Transaction History</h3>
                    </div>

                    {payments.length > 0 ? (
                        <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            {['Payment Date', 'Amount', 'Method', 'Transaction ID', 'Received By', 'Remarks'].map((head) => (
                                                <th key={head} className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                    {head}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {payments.map((payment) => (
                                            <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                                    {new Date(payment.payment_date).toLocaleDateString('en-IN', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-600">
                                                    +{formatCurrency(payment.amount)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 capitalize">
                                                        {payment.payment_method === 'upi' || payment.payment_method === 'card' || payment.payment_method === 'online' ? 'Online' : 'Cash'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                                                    {payment.transaction_id || '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                    {payment.received_by_name || 'System'}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500 italic">
                                                    {payment.remarks || '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-gray-50 rounded-xl border-dashed border-2 border-gray-200">
                            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-3xl">💸</span>
                            </div>
                            <p className="text-lg font-semibold text-gray-500">No payment history found</p>
                            <p className="text-sm text-gray-400 mt-1">Your payment history will appear here once payments are made</p>
                        </div>
                    )}
                </Card>
            )}

            {/* Payment Instructions */}
            <Card className="bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-100" title={<div className="flex items-center gap-2 text-cyan-800">ℹ️ Payment Instructions</div>} variant="elevated">
                <div className="prose prose-sm max-w-none text-cyan-900/80">
                    <p>
                        To make a fee payment, please contact the school accounts department or visit the school office during working hours.
                    </p>
                    <ul className="mt-2 space-y-1 list-disc list-inside">
                        <li>Accepted payment methods: <span className="font-semibold">Cash, Cheque, UPI, Card, Net Banking</span></li>
                        <li>Working hours: <span className="font-semibold">Monday to Friday, 9:00 AM to 4:00 PM</span></li>
                        <li>For any queries, contact: <span className="font-semibold select-all">accounts@school.edu</span> or call <span className="font-semibold select-all">+91-9876543210</span></li>
                    </ul>
                </div>
            </Card>
        </div>
    );
};


export default StudentFees;