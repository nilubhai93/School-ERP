import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import axios from 'axios';

import { API_URL } from '../../productionLink/productionLink';

const API_BASE_URL = API_URL;

const FeeManagement = () => {
    const [showModal, setShowModal] = useState(false);
    const [selectedClass, setSelectedClass] = useState(null);
    const [classFees, setClassFees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const [feeData, setFeeData] = useState({
        tuitionFee: '',
        libraryFee: '',
        sportsFee: '',
        labFee: '',
        examFee: '',
        transportFee: '',
        hostelFee: '',
        miscFee: ''
    });

    const [globalAdmissionFee, setGlobalAdmissionFee] = useState(0);
    const [isEditingAdmissionFee, setIsEditingAdmissionFee] = useState(false);
    const [tempAdmissionFee, setTempAdmissionFee] = useState('');
    const [admissionFeeLoading, setAdmissionFeeLoading] = useState(false);

    // Fetch classes and their fee structures from database
    useEffect(() => {
        fetchFeeStructures();
        fetchAdmissionFee();
    }, []);

    const fetchAdmissionFee = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/api/admin/fees/admission`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.data.success) {
                setGlobalAdmissionFee(response.data.amount);
            }
        } catch (error) {
            console.error('Error fetching admission fee:', error);
        }
    };

    const updateAdmissionFee = async () => {
        try {
            setAdmissionFeeLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_BASE_URL}/api/admin/fees/admission`,
                { amount: tempAdmissionFee },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success) {
                setGlobalAdmissionFee(tempAdmissionFee);
                setIsEditingAdmissionFee(false);
                alert('Admission fee updated successfully');
            }
        } catch (error) {
            console.error('Error updating admission fee:', error);
            alert('Failed to update admission fee');
        } finally {
            setAdmissionFeeLoading(false);
        }
    };

    const fetchFeeStructures = async () => {
        try {
            setLoading(true);
            setError(null);

            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/api/admin/fees/structure`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.data.success) {
                setClassFees(response.data.data);
            }
        } catch (err) {
            console.error('Error fetching fee structures:', err);
            setError('Failed to load fee structures. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleEditFees = (classItem) => {
        setSelectedClass(classItem);
        setFeeData({
            tuitionFee: classItem.tuition_fee || '',
            libraryFee: classItem.library_fee || '',
            sportsFee: classItem.sports_fee || '',
            labFee: classItem.lab_fee || '',
            examFee: classItem.exam_fee || '',
            transportFee: classItem.transport_fee || '',
            hostelFee: classItem.hostel_fee || '',
            miscFee: classItem.misc_fee || ''
        });
        setShowModal(true);
    };

    const handleSaveFees = async () => {
        try {
            setSaving(true);
            setError(null);

            const token = localStorage.getItem('token');
            const payload = {
                classId: selectedClass.class_id,
                tuitionFee: parseFloat(feeData.tuitionFee) || 0,
                libraryFee: parseFloat(feeData.libraryFee) || 0,
                sportsFee: parseFloat(feeData.sportsFee) || 0,
                labFee: parseFloat(feeData.labFee) || 0,
                examFee: parseFloat(feeData.examFee) || 0,
                transportFee: parseFloat(feeData.transportFee) || 0,
                hostelFee: parseFloat(feeData.hostelFee) || 0,
                miscFee: parseFloat(feeData.miscFee) || 0
            };

            const response = await axios.post(
                `${API_BASE_URL}/api/admin/fees/structure`,
                payload,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.success) {
                // Success - refresh the data
                await fetchFeeStructures();
                setShowModal(false);
                setSelectedClass(null);
                alert('Fee structure updated successfully!');
            }
        } catch (err) {
            console.error('Error saving fee structure:', err);
            setError('Failed to save fee structure. Please try again.');
            alert('Failed to save fee structure. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const calculateTotal = () => {
        return Object.values(feeData).reduce((sum, value) => sum + (parseFloat(value) || 0), 0);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                    <p className="text-slate-500 font-medium">Loading fee structures...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 md:space-y-8 pb-8">
            {/* Header Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-4 md:p-8 text-white shadow-xl md:shadow-2xl">
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-xl md:text-3xl font-bold tracking-tight">Fee Management 💰</h1>
                        <p className="mt-2 text-emerald-100 text-sm md:text-lg">
                            Configure admission and annual class fee structures.
                        </p>
                    </div>
                </div>
                {/* Decorative background circles */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white opacity-10 blur-3xl"></div>
                <div className="absolute bottom-0 right-20 -mb-20 w-60 h-60 rounded-full bg-emerald-400 opacity-20 blur-3xl"></div>
            </div>

            {/* Global Admission Fee Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-emerald-500"></div>
                <div className="flex items-start gap-4 z-10">
                    <div className="p-3 bg-emerald-100/50 rounded-full text-2xl text-emerald-600">
                        🏫
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">Global Admission Fee</h2>
                        <p className="text-sm text-slate-500 mt-1 max-w-lg">
                            This is a one-time fee applicable to all new student admissions across the institution.
                        </p>
                    </div>
                </div>

                <div className="flex items-end md:items-center gap-4 z-10 ml-12 md:ml-0">
                    {isEditingAdmissionFee ? (
                        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                            <span className="text-slate-400 font-medium">₹</span>
                            <input
                                type="number"
                                value={tempAdmissionFee}
                                onChange={(e) => setTempAdmissionFee(e.target.value)}
                                className="w-32 px-2 py-1 bg-white border border-slate-300 rounded focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none font-bold text-slate-800"
                                placeholder="Amount"
                                autoFocus
                            />
                            <div className="flex gap-1 ml-2">
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={updateAdmissionFee}
                                    disabled={admissionFeeLoading}
                                    className="!bg-emerald-600 hover:!bg-emerald-700"
                                >
                                    {admissionFeeLoading ? '...' : 'Save'}
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setIsEditingAdmissionFee(false)}
                                    disabled={admissionFeeLoading}
                                >
                                    ✕
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-6">
                            <div>
                                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Current Amount</p>
                                <p className="text-3xl font-bold text-emerald-600 tracking-tight">
                                    {formatCurrency(globalAdmissionFee)}
                                </p>
                            </div>
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                    setTempAdmissionFee(globalAdmissionFee);
                                    setIsEditingAdmissionFee(true);
                                }}
                                className="border-slate-300 hover:border-emerald-300 hover:text-emerald-700"
                            >
                                ✏️ Edit
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <span>⚠️</span> {error}
                </div>
            )}

            {/* Fee Structure Table */}
            <Card variant="elevated" className="p-0 overflow-hidden border border-slate-200">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h2 className="font-bold text-slate-800">Class Fee Structures</h2>
                    <span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                        {classFees.length} Classes Configured
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider sticky left-0 bg-slate-50 z-10 border-r border-slate-200">
                                    Class
                                </th>
                                {[
                                    'Tuition', 'Library', 'Sports', 'Lab', 'Exam',
                                    'Transport', 'Hostel', 'Misc'
                                ].map(head => (
                                    <th key={head} className="px-4 py-4 text-right text-xs font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">
                                        {head}
                                    </th>
                                ))}
                                <th className="px-6 py-4 text-right text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50/30">
                                    Total (Annual)
                                </th>
                                <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider sticky right-0 bg-slate-50 z-10 border-l border-slate-200">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-50">
                            {classFees.map((classItem, idx) => (
                                <tr key={classItem.class_id} className={`hover:bg-slate-50/80 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                                    <td className="px-6 py-4 whitespace-nowrap sticky left-0 bg-white z-10 border-r border-slate-100 group-hover:bg-slate-50/80">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                                                {classItem.class_name.replace('Class', '').trim()}
                                            </div>
                                            <div className="text-sm font-bold text-slate-800">
                                                {classItem.class_name}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-600 text-right font-medium">{formatCurrency(classItem.tuition_fee)}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 text-right">{formatCurrency(classItem.library_fee)}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 text-right">{formatCurrency(classItem.sports_fee)}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 text-right">{formatCurrency(classItem.lab_fee)}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 text-right">{formatCurrency(classItem.exam_fee)}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 text-right">{formatCurrency(classItem.transport_fee)}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 text-right">{formatCurrency(classItem.hostel_fee)}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 text-right">{formatCurrency(classItem.misc_fee)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right bg-emerald-50/10">
                                        <div className="text-sm font-bold text-emerald-700">
                                            {formatCurrency(classItem.total_fee)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <Badge variant={classItem.has_config ? 'success' : 'warning'} className="shadow-sm">
                                            {classItem.has_config ? 'Active' : 'Not Set'}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center sticky right-0 bg-white z-10 border-l border-slate-100">
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => handleEditFees(classItem)}
                                            className="hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                                        >
                                            {classItem.has_config ? 'Edit' : 'Configure'}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Fee Configuration Modal */}
            {showModal && selectedClass && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform scale-100 transition-all border border-slate-200">
                        <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-100 px-6 py-4 z-20">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                        💸 Configure Fees
                                    </h2>
                                    <p className="text-sm text-slate-500 mt-0.5">
                                        Setting structure for <span className="font-bold text-slate-800">{selectedClass.class_name}</span>
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-full p-2 transition-colors"
                                    disabled={saving}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <div className="p-6 md:p-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                                        Tuition Fee <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={feeData.tuitionFee}
                                        onChange={(e) => setFeeData({ ...feeData, tuitionFee: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium text-slate-800"
                                        placeholder="0.00"
                                        min="0"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                                        Exam Fee
                                    </label>
                                    <input
                                        type="number"
                                        value={feeData.examFee}
                                        onChange={(e) => setFeeData({ ...feeData, examFee: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium text-slate-800"
                                        placeholder="0.00"
                                        min="0"
                                    />
                                </div>

                                <div className="md:col-span-2 my-2 border-t border-slate-100"></div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">Library Fee</label>
                                    <input type="number" value={feeData.libraryFee} onChange={(e) => setFeeData({ ...feeData, libraryFee: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="0.00" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">Sports Fee</label>
                                    <input type="number" value={feeData.sportsFee} onChange={(e) => setFeeData({ ...feeData, sportsFee: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="0.00" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">Lab Fee</label>
                                    <input type="number" value={feeData.labFee} onChange={(e) => setFeeData({ ...feeData, labFee: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="0.00" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">Transport Fee</label>
                                    <input type="number" value={feeData.transportFee} onChange={(e) => setFeeData({ ...feeData, transportFee: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="0.00" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">Hostel Fee</label>
                                    <input type="number" value={feeData.hostelFee} onChange={(e) => setFeeData({ ...feeData, hostelFee: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="0.00" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">Misc Fee</label>
                                    <input type="number" value={feeData.miscFee} onChange={(e) => setFeeData({ ...feeData, miscFee: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="0.00" />
                                </div>
                            </div>

                            {/* Total Calculation */}
                            <div className="mt-8 p-5 bg-emerald-50 rounded-xl border border-emerald-100 flex justify-between items-center">
                                <div>
                                    <span className="block text-xs font-bold text-emerald-600 uppercase tracking-wide">Total Annual Fee</span>
                                    <span className="text-xs text-emerald-500">Calculated sum of all components</span>
                                </div>
                                <span className="text-3xl font-bold text-emerald-600">
                                    {formatCurrency(calculateTotal())}
                                </span>
                            </div>
                        </div>

                        <div className="sticky bottom-0 bg-gray-50 border-t border-slate-200 px-6 py-4 flex justify-end gap-3 z-20 rounded-b-2xl">
                            <Button
                                variant="secondary"
                                onClick={() => setShowModal(false)}
                                disabled={saving}
                                className="!bg-white hover:!bg-slate-100 border-slate-300"
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                onClick={handleSaveFees}
                                disabled={saving}
                                className="!bg-emerald-600 hover:!bg-emerald-700 shadow-md hover:shadow-lg transform active:scale-95 transition-all"
                            >
                                {saving ? 'Saving Changes...' : 'Save Fee Structure'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FeeManagement;
