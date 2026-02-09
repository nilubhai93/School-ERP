import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

const StatCard = ({ title, value, icon, color, trend, borderColor }) => {
    // Map tailwind border classes to hex colors for inline style fallback
    const borderColors = {
        'border-blue-500': '#3b82f6',
        'border-cyan-500': '#06b6d4',
        'border-indigo-500': '#6366f1',
        'border-emerald-500': '#10b981',
        'border-purple-500': '#a855f7',
        'border-orange-500': '#f97316',
        'border-red-500': '#ef4444',
        'border-amber-500': '#f59e0b',
    };

    return (
        <Card
            variant="elevated"
            className={`hover:translate-y-[-4px] hover:shadow-2xl transition-all duration-300 cursor-default group h-full border-l-4 ${borderColor}`}
            style={{ borderLeftColor: borderColors[borderColor] }}
        >
            <div className="flex items-center justify-between h-full gap-2">
                <div className="flex-1 min-w-0">
                    <p className="text-[10px] md:text-xs font-medium text-slate-500 leading-tight mb-1">{title}</p>
                    <p className="text-xl md:text-2xl lg:text-3xl font-bold text-slate-800 whitespace-nowrap">{value}</p>
                    {trend && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] md:text-xs font-medium bg-green-50 text-green-700 mt-2">
                            {trend}
                        </span>
                    )}
                </div>
                <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center text-lg md:text-xl ${color} flex-shrink-0`}>
                    {icon}
                </div>
            </div>
        </Card>
    );
};

const AdminDashboard = () => {
    const navigate = useNavigate();
    // State for dashboard data
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalTeachers: 0,
        totalStaff: 0,
        pendingApprovals: 0
    });
    const [pendingRequisitions, setPendingRequisitions] = useState([]);
    const [activeGrievances, setActiveGrievances] = useState([]);
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch Data from Backend
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = {
                    headers: { 'Authorization': `Bearer ${token}` }
                };

                // 1. Fetch Stats & Lists in parallel
                const [statsRes, reqRes, grievRes] = await Promise.all([
                    axios.get(`${API_URL}/api/admin/dashboard`, config),
                    axios.get(`${API_URL}/api/admin/requisitions?status=pending`, config),
                    axios.get(`${API_URL}/api/admin/grievances`, config) // Fetch all to filter active ones
                ]);

                if (statsRes.data.success) {
                    setStats(statsRes.data.stats);
                }

                if (reqRes.data.success) {
                    setPendingRequisitions(reqRes.data.requisitions);
                }

                if (grievRes.data.success) {
                    // Filter for Active Grievances (Pending or In Progress)
                    const active = grievRes.data.grievances.filter(g =>
                        g.status === 'pending' || g.status === 'in_progress'
                    );
                    setActiveGrievances(active);
                }

                // 2. Generate "Recent Activity" dynamically from the fetched data
                // Combine recent requisitions and grievances to create a feed
                const combinedActivity = [
                    ...reqRes.data.requisitions.map(r => ({
                        type: 'requisition',
                        title: 'New Requisition',
                        desc: `${r.item} requested by ${r.teacher_name}`,
                        time: new Date(r.submitted_date),
                        icon: '✅',
                        color: 'bg-green-50'
                    })),
                    ...grievRes.data.grievances.map(g => ({
                        type: 'grievance',
                        title: 'New Grievance',
                        desc: `${g.category} issue reported by ${g.student_name}`,
                        time: new Date(g.submitted_date),
                        icon: '📢',
                        color: 'bg-red-50'
                    }))
                ];

                // Sort by date (newest first) and take top 3
                combinedActivity.sort((a, b) => b.time - a.time);
                setRecentActivity(combinedActivity.slice(0, 3));

                setLoading(false);
            } catch (err) {
                console.error("Error fetching dashboard data:", err);
                setError("Failed to load dashboard data. Please check your connection.");
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Helper to format "time ago" (simple version)
    const formatTimeAgo = (date) => {
        const now = new Date();
        const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

        if (diffInHours < 24) return `${diffInHours} hours ago`;
        return `${Math.floor(diffInHours / 24)} days ago`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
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

    const adminName = localStorage.getItem('userName') || 'Admin';

    return (
        <div className="space-y-4 md:space-y-8 pb-8">
            {/* Welcome Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 md:p-8 text-white shadow-xl md:shadow-2xl">
                <div className="relative z-10">
                    <h1 className="text-xl md:text-3xl font-bold tracking-tight">Welcome Back, {adminName}! 👋</h1>
                    <p className="mt-2 text-indigo-100 text-sm md:text-lg max-w-2xl">
                        {stats.pendingRequisitions > 0 ? (
                            <>You have <span className="font-semibold text-white">{stats.pendingRequisitions} pending approvals</span> waiting for your attention.</>
                        ) : (
                            <>System is running smoothly. Great job managing the school!</>
                        )}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-3 md:flex md:gap-4">
                        <button
                            onClick={() => navigate('/admin/requisitions')}
                            className="w-full md:w-auto px-4 py-2 bg-white text-indigo-600 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-90 transition-all shadow-md active:scale-95"
                        >
                            Approve Requests
                        </button>
                        <button
                            onClick={() => navigate('/admin/users')}
                            className="w-full md:w-auto px-4 py-2 bg-indigo-700 bg-opacity-40 text-white border border-white/20 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-50 transition-all active:scale-95"
                        >
                            Manage Users
                        </button>
                    </div>
                </div>
                {/* Decorative background circles */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white opacity-10 blur-3xl"></div>
                <div className="absolute bottom-0 right-20 -mb-20 w-60 h-60 rounded-full bg-indigo-400 opacity-20 blur-3xl"></div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
                <StatCard
                    title="Total Students"
                    value={stats.totalStudents}
                    icon="🎓"
                    color="bg-blue-100 text-blue-600"
                    borderColor="border-blue-500"
                />
                <StatCard
                    title="Total Teachers"
                    value={stats.totalTeachers}
                    icon="👨‍🏫"
                    color="bg-emerald-100 text-emerald-600"
                    borderColor="border-emerald-500"
                />
                <StatCard
                    title="Total Staff"
                    value={stats.totalStaff}
                    icon="👥"
                    color="bg-purple-100 text-purple-600"
                    borderColor="border-purple-500"
                />
                <StatCard
                    title="Pending Approvals"
                    value={stats.pendingRequisitions || 0}
                    icon="⏳"
                    color="bg-amber-100 text-amber-600"
                    borderColor="border-amber-500"
                />
            </div>

            {/* Pending Approvals Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pending Requisitions */}
                <Card title="Pending Requisitions" subtitle={`${pendingRequisitions.length} items awaiting approval`} variant="elevated">
                    <div className="space-y-3">
                        {pendingRequisitions.length === 0 ? (
                            <p className="text-center text-slate-400 py-8 italic">No pending requisitions</p>
                        ) : (
                            pendingRequisitions.slice(0, 3).map((req) => (
                                <div key={req.id} className="border border-slate-100 rounded-xl p-4 hover:border-indigo-100 transition-colors">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-bold text-slate-800">{req.item}</h4>
                                            <p className="text-xs text-slate-500 mt-1 line-clamp-1 font-medium">By: {req.teacher_name} (ID: {req.employee_id})</p>
                                            <div className="flex gap-2 mt-2">
                                                <Badge variant="info" size="sm">Qty: {req.quantity}</Badge>
                                                <Badge variant={req.urgency === 'High' ? 'danger' : 'warning'} size="sm">
                                                    {req.urgency}
                                                </Badge>
                                            </div>
                                        </div>
                                        <Badge variant="pending" size="sm">{req.status}</Badge>
                                    </div>
                                </div>
                            ))
                        )}
                        {pendingRequisitions.length > 3 && (
                            <button
                                onClick={() => navigate('/admin/requisitions')}
                                className="w-full text-sm text-blue-600 text-center py-2 hover:underline font-medium"
                            >
                                View all {pendingRequisitions.length} requisitions →
                            </button>
                        )}
                    </div>
                </Card>

                {/* Active Grievances */}
                <Card title="Active Grievances" subtitle={`${activeGrievances.length} grievances need attention`} variant="elevated">
                    <div className="space-y-3">
                        {activeGrievances.length === 0 ? (
                            <p className="text-center text-slate-400 py-8 italic">No active grievances</p>
                        ) : (
                            activeGrievances.slice(0, 3).map((grievance) => (
                                <div key={grievance.id} className="border border-slate-100 rounded-xl p-4 hover:border-violet-100 transition-colors">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-bold text-slate-800">{grievance.subject}</h4>
                                            <p className="text-xs text-slate-500 mt-1 line-clamp-1 font-medium">By: {grievance.student_name} ({grievance.class})</p>
                                            <div className="flex gap-2 mt-2">
                                                <Badge variant="info" size="sm">{grievance.category}</Badge>
                                            </div>
                                        </div>
                                        <Badge
                                            variant={grievance.status === 'in_progress' ? 'warning' : 'pending'}
                                            size="sm"
                                        >
                                            {grievance.status === 'in_progress' ? 'In Progress' : 'Pending'}
                                        </Badge>
                                    </div>
                                </div>
                            ))
                        )}
                        {activeGrievances.length > 3 && (
                            <button
                                onClick={() => navigate('/admin/grievances')}
                                className="w-full text-sm text-blue-600 text-center py-2 hover:underline font-medium"
                            >
                                View all {activeGrievances.length} grievances →
                            </button>
                        )}
                    </div>
                </Card>
            </div>

            {/* System Activity - Dynamically Generated */}
            <Card title="Recent System Activity" variant="elevated">
                <div className="space-y-3">
                    {recentActivity.length > 0 ? (
                        recentActivity.map((activity, index) => (
                            <div key={index} className={`flex items-start gap-3 p-3 rounded-lg ${activity.color}`}>
                                <div className="text-2xl">{activity.icon}</div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                                    <p className="text-xs text-gray-600">{activity.desc}</p>
                                    <p className="text-xs text-gray-500 mt-1">{formatTimeAgo(activity.time)}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-slate-400 py-8 italic">No recent activity recorded.</p>
                    )}
                </div>
            </Card>

            {/* Quick Actions */}
            <Card title="Quick Actions" variant="elevated">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button
                        onClick={() => navigate('/admin/users')}
                        className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all duration-300 group text-left"
                    >
                        <div className="w-12 h-12 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                            👥
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800">Manage Users</h4>
                            <p className="text-xs text-slate-500 mt-0.5">Add or edit users</p>
                        </div>
                    </button>

                    <button
                        onClick={() => navigate('/admin/requisitions')}
                        className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50 transition-all duration-300 group text-left"
                    >
                        <div className="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                            ✔️
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800">Approve Requisitions</h4>
                            <p className="text-xs text-slate-500 mt-0.5">Review requests</p>
                        </div>
                    </button>

                    <button
                        onClick={() => navigate('/admin/grievances')}
                        className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-violet-200 hover:bg-violet-50 transition-all duration-300 group text-left"
                    >
                        <div className="w-12 h-12 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                            📢
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800">Manage Grievances</h4>
                            <p className="text-xs text-slate-500 mt-0.5">Handle complaints</p>
                        </div>
                    </button>

                    <button
                        onClick={() => navigate('/admin/students')}
                        className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-amber-200 hover:bg-amber-50 transition-all duration-300 group text-left"
                    >
                        <div className="w-12 h-12 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                            🎓
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800">View Students</h4>
                            <p className="text-xs text-slate-500 mt-0.5">Student records</p>
                        </div>
                    </button>
                </div>
            </Card>
        </div>
    );
};

export default AdminDashboard;