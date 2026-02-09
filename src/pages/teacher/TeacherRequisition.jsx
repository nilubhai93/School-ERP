import React, { useState, useEffect } from 'react';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

const CreateRequisition = () => {


    const [formData, setFormData] = useState({
        item: '',
        quantity: '',
        description: '',
        urgency: 'Medium',
        category: 'Educational Equipment',
    });

    const [teacherRequisitions, setTeacherRequisitions] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch requisitions on component mount
    useEffect(() => {
        fetchRequisitions();
    }, []);

    const fetchRequisitions = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/teacher/my-requisitions`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setTeacherRequisitions(data);
            }
        } catch (error) {
            console.error('Error fetching requisitions:', error);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem('token');


            const response = await fetch(`${API_URL}/api/teacher/requisitions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    item: formData.item,
                    quantity: parseInt(formData.quantity),
                    description: formData.description,
                    urgency: formData.urgency,
                    category: formData.category,
                }),
            });

            if (response.ok) {
                alert('Requisition submitted successfully!');
                setFormData({
                    item: '',
                    quantity: '',
                    description: '',
                    urgency: 'Medium',
                    category: 'Educational Equipment'
                });
                fetchRequisitions(); // Refresh the list
            } else {
                alert('Failed to submit requisition');
            }
        } catch (error) {
            console.error('Error submitting requisition:', error);
            alert('Failed to submit requisition');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 md:space-y-8 pb-10">
            {/* Header Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 md:p-8 text-white shadow-xl">
                <div className="relative z-10">
                    <h1 className="text-2xl md:text-3xl font-bold">Resquisition Portal 📋</h1>
                    <p className="mt-2 text-indigo-100 text-sm md:text-base max-w-2xl opacity-90">
                        Request educational equipment, stationery, or supplies for your department and track their approval status.
                    </p>
                </div>
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white opacity-10 blur-3xl"></div>
                <div className="absolute bottom-0 right-20 -mb-20 w-60 h-60 rounded-full bg-indigo-400 opacity-20 blur-3xl"></div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
                {/* Create Form */}
                <Card title="New Request" subtitle="Submit your requirements" variant="elevated">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Item Name</label>
                            <Input
                                name="item"
                                value={formData.item}
                                onChange={handleChange}
                                placeholder="e.g., Scientific Calculator, Whiteboard Markers"
                                required
                                className="!mb-0"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quantity</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    min="1"
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-semibold text-slate-700 outline-none"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Category</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-semibold text-slate-700 outline-none"
                                >
                                    <option value="Educational Equipment">Educational Equipment</option>
                                    <option value="Books">Books</option>
                                    <option value="Lab Supplies">Lab Supplies</option>
                                    <option value="Stationery">Stationery</option>
                                    <option value="Technology">Technology</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Urgency Level</label>
                            <div className="flex gap-3">
                                {['Low', 'Medium', 'High'].map((level) => (
                                    <button
                                        key={level}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, urgency: level })}
                                        className={`flex-1 py-3 px-2 rounded-xl text-xs font-bold border-2 transition-all ${formData.urgency === level
                                                ? level === 'High' ? 'bg-rose-50 border-rose-500 text-rose-600 shadow-sm' :
                                                    level === 'Medium' ? 'bg-amber-50 border-amber-500 text-amber-600 shadow-sm' :
                                                        'bg-indigo-50 border-indigo-500 text-indigo-600 shadow-sm'
                                                : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                                            }`}
                                    >
                                        {level}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Requirement Details</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Why is this item needed? Provide specific details."
                                required
                                rows="4"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-semibold text-slate-700 outline-none resize-none"
                            ></textarea>
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            className="w-full h-14 rounded-xl font-bold shadow-lg shadow-indigo-100"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Submitting Request...
                                </span>
                            ) : 'Send Requisition'}
                        </Button>
                    </form>
                </Card>

                {/* My Requisitions */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="text-xl font-bold text-slate-800 tracking-tight">Recent Requests</h3>
                        <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-widest">{teacherRequisitions.length} Total</span>
                    </div>

                    <div className="space-y-4">
                        {teacherRequisitions.length === 0 ? (
                            <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                <p className="text-slate-400 font-medium italic">No requisition history found.</p>
                            </div>
                        ) : (
                            teacherRequisitions.map((req) => (
                                <div key={req.id} className="group bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300">
                                    <div className="flex justify-between items-start gap-4 mb-4">
                                        <div className="overflow-hidden">
                                            <h4 className="font-bold text-slate-800 truncate text-base md:text-lg tracking-tight group-hover:text-indigo-600 transition-colors uppercase">{req.item}</h4>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-[10px] font-bold uppercase tracking-wider border border-indigo-100">{req.category}</span>
                                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${req.urgency === 'High' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                                        req.urgency === 'Medium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                            'bg-blue-50 text-blue-600 border-blue-100'
                                                    }`}>
                                                    {req.urgency} Priority
                                                </span>
                                            </div>
                                        </div>
                                        <Badge
                                            variant={
                                                req.status === 'Approved' ? 'approved' :
                                                    req.status === 'Rejected' ? 'rejected' :
                                                        'pending'
                                            }
                                            className="!rounded-lg md:text-xs font-black uppercase tracking-[0.1em]"
                                        >
                                            {req.status}
                                        </Badge>
                                    </div>

                                    <p className="text-slate-500 text-sm leading-relaxed line-clamp-2 md:line-clamp-none mb-4">{req.description}</p>

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-50 text-[10px] font-bold text-slate-400 tracking-widest uppercase">
                                        <div className="flex items-center gap-4">
                                            <span>Qty: {req.quantity}</span>
                                            <span>Date: {req.submitted_date}</span>
                                        </div>
                                        {req.status === 'Approved' && req.approved_date && <span className="text-emerald-500">Approved: {req.approved_date}</span>}
                                        {req.status === 'Rejected' && req.rejected_date && <span className="text-rose-500">Rejected: {req.rejected_date}</span>}
                                    </div>

                                    {req.rejection_reason && (
                                        <div className="mt-4 p-4 bg-rose-50/50 border border-rose-100 rounded-xl">
                                            <p className="text-xs font-black text-rose-400 tracking-widest uppercase mb-1">Admin Feedback:</p>
                                            <p className="text-xs font-semibold text-rose-700 italic">"{req.rejection_reason}"</p>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateRequisition;