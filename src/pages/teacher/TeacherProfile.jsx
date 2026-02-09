import React, { useState, useEffect } from 'react';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';

const TeacherProfile = () => {
    const [teacher, setTeacher] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchTeacherProfile();
    }, []);

    const fetchTeacherProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/teacher/profile`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setTeacher(data.teacher);
            } else {
                setError(data.message || 'Failed to fetch profile');
            }
        } catch (err) {
            console.error('Error fetching profile:', err);
            setError('Failed to fetch profile. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading profile...</p>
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

    if (!teacher) {
        return (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
                Teacher profile not found
            </div>
        );
    }

    return (
        <div className="space-y-4 md:space-y-6 pb-8">
            {/* Profile Header */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 md:p-8 text-white shadow-xl md:shadow-2xl">
                <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-4xl md:text-5xl font-bold shadow-inner">
                        {teacher.name ? teacher.name.charAt(0).toUpperCase() : 'T'}
                    </div>
                    <div className="text-center md:text-left flex-1">
                        <h1 className="text-2xl md:text-4xl font-bold tracking-tight">{teacher.name}</h1>
                        <p className="mt-2 text-indigo-100 text-sm md:text-lg font-medium opacity-90">
                            {teacher.designation || 'Teacher'} • {teacher.subject || 'General'}
                        </p>
                        <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-2">
                            <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs md:text-sm font-semibold border border-white/20">
                                ID: {teacher.employee_id}
                            </span>
                            <span className="px-3 py-1 bg-emerald-500/30 backdrop-blur-sm text-emerald-100 rounded-full text-xs md:text-sm font-semibold border border-emerald-500/20">
                                {teacher.status?.charAt(0).toUpperCase() + teacher.status?.slice(1)}
                            </span>
                        </div>
                    </div>
                </div>
                {/* Decorative background circles */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white opacity-10 blur-3xl"></div>
                <div className="absolute bottom-0 right-20 -mb-20 w-60 h-60 rounded-full bg-indigo-400 opacity-20 blur-3xl"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Personal Information */}
                <div className="lg:col-span-2 space-y-6">
                    <Card title="Detailed Information" variant="elevated">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                                <p className="text-slate-800 font-semibold">{teacher.name || 'Not provided'}</p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Date of Birth</label>
                                <p className="text-slate-800 font-semibold">
                                    {teacher.date_of_birth
                                        ? new Date(teacher.date_of_birth).toLocaleDateString('en-IN', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })
                                        : 'Not provided'}
                                </p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gender</label>
                                <p className="text-slate-800 font-semibold">{teacher.gender || 'Not provided'}</p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Qualification</label>
                                <p className="text-slate-800 font-semibold">{teacher.qualification || 'Not provided'}</p>
                            </div>
                            <div className="md:col-span-2 space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Address</label>
                                <p className="text-slate-800 font-semibold leading-relaxed">{teacher.address || 'Not provided'}</p>
                            </div>
                        </div>
                    </Card>

                    <Card title="Professional Details" variant="elevated">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Subject Specialization</label>
                                <p className="text-slate-800 font-semibold">{teacher.subject || 'Not provided'}</p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Experience</label>
                                <p className="text-slate-800 font-semibold">{teacher.experience ? `${teacher.experience} years` : 'Not provided'}</p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Joining Date</label>
                                <p className="text-slate-800 font-semibold">
                                    {teacher.joining_date
                                        ? new Date(teacher.joining_date).toLocaleDateString('en-IN', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })
                                        : 'Not available'}
                                </p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Department</label>
                                <p className="text-slate-800 font-semibold">Academic</p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Sidebar Cards */}
                <div className="space-y-6">
                    <Card title="Contact Info" variant="elevated">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center text-lg">📧</div>
                                <div className="overflow-hidden">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Email Address</p>
                                    <p className="text-slate-800 font-semibold text-sm truncate">{teacher.email || 'N/A'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-lg">📱</div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Phone Number</p>
                                    <p className="text-slate-800 font-semibold text-sm">{teacher.phone || 'N/A'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <div className="w-10 h-10 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center text-lg">🆘</div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Emergency Contact</p>
                                    <p className="text-slate-800 font-semibold text-sm">{teacher.emergency_contact || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {teacher.classes && teacher.classes.length > 0 && (
                        <Card title="Assigned Classes" variant="elevated">
                            <div className="grid grid-cols-2 gap-2">
                                {teacher.classes.map((cls, index) => (
                                    <div
                                        key={index}
                                        className="px-3 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-100 text-center"
                                    >
                                        Class {cls}
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TeacherProfile;
