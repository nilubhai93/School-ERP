import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

const StatCard = ({ title, value, icon, color, trend }) => (
    <Card variant="elevated" className="hover:translate-y-[-4px] hover:shadow-2xl transition-all duration-300 cursor-default group h-full">
        <div className="flex flex-col h-full justify-between">
            <div className="flex items-start justify-between mb-2">
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center text-xl md:text-2xl ${color}`}>
                    {icon}
                </div>
                {trend && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] md:text-xs font-medium bg-green-50 text-green-700">
                        {trend}
                    </span>
                )}
            </div>
            <div>
                <p className="text-xs md:text-sm font-medium text-slate-500 truncate">{title}</p>
                <p className="text-lg md:text-2xl lg:text-3xl font-bold text-slate-800 mt-1 truncate">{value}</p>
            </div>
        </div>
    </Card>
);

const StudentDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dashboardData, setDashboardData] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');

            const response = await fetch(`${API_URL}/api/student/dashboard`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            console.log('Dashboard Data:', data);

            if (data.success) {
                setDashboardData(data);
            } else {
                setError(data.message || 'Failed to fetch dashboard data');
            }
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError('Failed to fetch dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading dashboard...</p>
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

    const { studentName, stats, announcements, subjects } = dashboardData || {};

    return (
        <div className="space-y-4 md:space-y-8 pb-8">
            {/* Welcome Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 md:p-8 text-white shadow-xl md:shadow-2xl">
                <div className="relative z-10">
                    <h1 className="text-xl md:text-3xl font-bold tracking-tight">Welcome Back, {studentName}! 👋</h1>
                    <p className="mt-2 text-indigo-100 text-sm md:text-lg max-w-2xl">
                        {stats?.upcomingEvents > 0 ? (
                            <>You have <span className="font-semibold text-white">{stats.upcomingEvents} upcoming events</span>. Stay focused!</>
                        ) : (
                            <>Stay focused and keep up the great work!</>
                        )}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-3 md:flex md:gap-4">
                        <button
                            onClick={() => navigate('/student/attendance')}
                            className="w-full md:w-auto px-4 py-2 bg-white text-indigo-600 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-90 transition-all shadow-md active:scale-95"
                        >
                            View Attendance
                        </button>
                        <button
                            onClick={() => navigate('/student/timetable')}
                            className="w-full md:w-auto px-4 py-2 bg-indigo-700 bg-opacity-40 text-white border border-white/20 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-50 transition-all active:scale-95"
                        >
                            View Schedule
                        </button>
                    </div>
                </div>
                {/* Decorative background circles */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white opacity-10 blur-3xl"></div>
                <div className="absolute bottom-0 right-20 -mb-20 w-60 h-60 rounded-full bg-indigo-400 opacity-20 blur-3xl"></div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6">
                <StatCard
                    title="Attendance"
                    value={`${stats?.attendancePercentage || 0}%`}
                    icon="📊"
                    color="bg-emerald-100 text-emerald-600"
                />
                <StatCard
                    title="Pending Fees"
                    value={`₹${parseFloat(stats?.pendingFees || 0).toLocaleString('en-IN')}`}
                    icon="💰"
                    color="bg-amber-100 text-amber-600"
                />
                <StatCard
                    title="Upcoming Events"
                    value={stats?.upcomingEvents || 0}
                    icon="📅"
                    color="bg-blue-100 text-blue-600"
                />
                <StatCard
                    title="Grievances"
                    value={stats?.submittedGrievances || 0}
                    icon="📝"
                    color="bg-violet-100 text-violet-600"
                />
                <StatCard
                    title="Class Strength"
                    value={stats?.totalStudentsInClass || 0}
                    icon="👥"
                    color="bg-pink-100 text-pink-600"
                />
            </div>

            {/* My Subjects Section */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <span className="text-2xl">📚</span> My Subjects
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {subjects && subjects.length > 0 ? (
                        subjects.map((subject, index) => (
                            <Card key={index} variant="elevated" className="hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg">
                                        {subject.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-800">{subject.name}</h3>
                                        <p className="text-xs text-gray-500 font-mono">{subject.code}</p>
                                    </div>
                                </div>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                            <p className="text-gray-500">No subjects assigned yet.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="md:col-span-3">
                <Card title="Quick Actions" variant="elevated" className="h-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <button
                            onClick={() => navigate('/student/attendance')}
                            className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all duration-300 group text-left"
                        >
                            <div className="w-12 h-12 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                📅
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">View Attendance</h4>
                                <p className="text-xs text-slate-500 mt-0.5">Check your daily records</p>
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/student/grievance')}
                            className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-violet-200 hover:bg-violet-50 transition-all duration-300 group text-left"
                        >
                            <div className="w-12 h-12 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                📝
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">Submit Grievance</h4>
                                <p className="text-xs text-slate-500 mt-0.5">Report an issue</p>
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/student/profile')}
                            className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50 transition-all duration-300 group text-left"
                        >
                            <div className="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                👤
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">View Profile</h4>
                                <p className="text-xs text-slate-500 mt-0.5">Personal details</p>
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/student/fees')}
                            className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-amber-200 hover:bg-amber-50 transition-all duration-300 group text-left"
                        >
                            <div className="w-12 h-12 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                💳
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">Pay Fees</h4>
                                <p className="text-xs text-slate-500 mt-0.5">Clear pending dues</p>
                            </div>
                        </button>
                    </div>
                </Card>
            </div >
        </div >
    );
};

export default StudentDashboard;