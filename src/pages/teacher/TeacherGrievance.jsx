import React, { useState, useEffect } from 'react';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

const API_BASE = API_URL;

const TeacherGrievance = () => {
    const [formData, setFormData] = useState({
        subject: '',
        category: 'Salary',
        description: '',
        priority: 'Medium'
    });

    const [submittedGrievances, setSubmittedGrievances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchGrievances();
    }, []);

    const fetchGrievances = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE}/api/teacher/grievances`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setSubmittedGrievances(data.grievances || []);
            }
        } catch (error) {
            console.error('Error fetching grievances:', error);
        } finally {
            setLoading(false);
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
        setSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE}/api/teacher/grievances`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                alert('Grievance submitted successfully!');
                setFormData({ subject: '', category: 'Salary', description: '', priority: 'Medium' });
                fetchGrievances();
            } else {
                const error = await response.json();
                alert(error.message || 'Failed to submit grievance');
            }
        } catch (error) {
            console.error('Error submitting grievance:', error);
            alert('Error submitting grievance');
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <div className="space-y-6 md:space-y-8 pb-10">
            {/* Header Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 md:p-8 text-white shadow-xl">
                <div className="relative z-10">
                    <h1 className="text-2xl md:text-3xl font-bold">Grievance Portal 📝</h1>
                    <p className="mt-2 text-indigo-100 text-sm md:text-base max-w-2xl opacity-90">
                        Have a concern or suggestion? We're listening. Submit your grievances here and track their resolution status.
                    </p>
                </div>
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white opacity-10 blur-3xl"></div>
                <div className="absolute bottom-0 right-20 -mb-20 w-60 h-60 rounded-full bg-indigo-400 opacity-20 blur-3xl"></div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
                {/* Submit Form */}
                <Card title="New Submission" subtitle="Tell us what's on your mind" variant="elevated">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Subject</label>
                            <Input
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                placeholder="Brief description of the issue"
                                required
                                className="!mb-0"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Category</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-semibold text-slate-700 outline-none"
                                >
                                    <option value="Salary">Salary</option>
                                    <option value="Infrastructure">Infrastructure</option>
                                    <option value="Workload">Workload</option>
                                    <option value="Management">Management</option>
                                    <option value="Facilities">Facilities</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Priority Level</label>
                                <select
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-semibold text-slate-700 outline-none"
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Detailed Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Explain the issue in detail..."
                                required
                                rows="5"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-semibold text-slate-700 outline-none resize-none"
                            ></textarea>
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            className="w-full h-14 rounded-xl font-bold shadow-lg shadow-indigo-100"
                            disabled={submitting}
                        >
                            {submitting ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Submitting Concern...
                                </span>
                            ) : 'Submit Grievance'}
                        </Button>
                    </form>
                </Card>

                {/* Submitted Grievances */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="text-xl font-bold text-slate-800 tracking-tight">Support History</h3>
                        <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-widest">{submittedGrievances.length} Active</span>
                    </div>

                    <div className="space-y-4">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 grayscale opacity-40">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-4"></div>
                                <p className="font-bold uppercase tracking-[0.2em] text-[10px] text-slate-500">Syncing Cases...</p>
                            </div>
                        ) : submittedGrievances.length === 0 ? (
                            <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                <p className="text-slate-400 font-medium italic">No grievance history found.</p>
                            </div>
                        ) : (
                            submittedGrievances.map((grievance) => (
                                <div key={grievance.id} className="group bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300">
                                    <div className="flex justify-between items-start gap-4 mb-4">
                                        <div className="overflow-hidden">
                                            <h4 className="font-bold text-slate-800 truncate text-base md:text-lg tracking-tight group-hover:text-indigo-600 transition-colors uppercase">{grievance.subject}</h4>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-[10px] font-bold uppercase tracking-wider border border-indigo-100">{grievance.category}</span>
                                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${grievance.priority === 'High' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                                        grievance.priority === 'Medium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                            'bg-blue-50 text-blue-600 border-blue-100'
                                                    }`}>
                                                    {grievance.priority} Priority
                                                </span>
                                            </div>
                                        </div>
                                        <Badge
                                            variant={
                                                grievance.status === 'Resolved' ? 'success' :
                                                    grievance.status === 'In Progress' ? 'warning' :
                                                        'pending'
                                            }
                                            className="!rounded-lg md:text-xs font-black uppercase tracking-[0.1em]"
                                        >
                                            {grievance.status}
                                        </Badge>
                                    </div>

                                    <p className="text-slate-500 text-sm leading-relaxed mb-4">{grievance.description}</p>

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-50 text-[10px] font-bold text-slate-400 tracking-widest uppercase">
                                        <div className="flex items-center gap-4">
                                            <span>Case ID: #{grievance.id}</span>
                                            <span>Date: {formatDate(grievance.submitted_date)}</span>
                                        </div>
                                        {grievance.assigned_to && <span className="text-indigo-500">Rep: {grievance.assigned_to}</span>}
                                    </div>

                                    {grievance.resolution && (
                                        <div className="mt-4 p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                                            <p className="text-xs font-black text-emerald-400 tracking-widest uppercase mb-1">Resolution Summary:</p>
                                            <p className="text-xs font-semibold text-emerald-700 italic">"{grievance.resolution}"</p>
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

export default TeacherGrievance;
