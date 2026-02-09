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

const TeacherDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState({
        teacherName: '',
        stats: {
            classesToday: 0,
            attendanceRate: 0,
            totalStudents: 0,
            pendingRequisitions: 0,
            pendingGrievances: 0
        },
        schedule: [],
        pendingRequisitions: [],
        pendingGrievances: []
    });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/teacher/dashboard-stats`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    setDashboardData(data);
                }
            } else {
                console.error('Failed to fetch dashboard data');
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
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

    const { teacherName, stats, schedule: todaySchedule, pendingRequisitions, pendingGrievances = [] } = dashboardData;

    return (
        <div className="space-y-4 md:space-y-8 pb-8">
            {/* Welcome Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 md:p-8 text-white shadow-xl md:shadow-2xl">
                <div className="relative z-10">
                    <h1 className="text-xl md:text-3xl font-bold tracking-tight">Welcome Back, {teacherName || 'Teacher'}! 👋</h1>
                    <p className="mt-2 text-indigo-100 text-sm md:text-lg max-w-2xl">
                        You have <span className="font-semibold text-white">{stats.classesToday} classes</span> scheduled for today. Have a productive day!
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-3 md:flex md:gap-4">
                        <button
                            onClick={() => navigate('/teacher/attendance')}
                            className="w-full md:w-auto px-4 py-2 bg-white text-indigo-600 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-90 transition-all shadow-md active:scale-95"
                        >
                            Mark Attendance
                        </button>
                        <button
                            onClick={() => navigate('/teacher/timetable')}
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
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
                <StatCard
                    title="Classes Today"
                    value={stats.classesToday}
                    icon="📚"
                    color="bg-blue-100 text-blue-600"
                />
                <StatCard
                    title="Attendance Rate"
                    value={`${stats.attendanceRate}%`}
                    icon="✅"
                    color="bg-emerald-100 text-emerald-600"
                />
                <StatCard
                    title="Total Students"
                    value={stats.totalStudents}
                    icon="👥"
                    color="bg-purple-100 text-purple-600"
                />
                <StatCard
                    title="Requisitions"
                    value={stats.pendingRequisitions}
                    icon="📋"
                    color="bg-amber-100 text-amber-600"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Today's Schedule */}
                <Card title="Today's Schedule" subtitle="Your classes for today" variant="elevated">
                    {todaySchedule.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">No classes scheduled for today.</p>
                    ) : (
                        <div className="space-y-3">
                            {todaySchedule.map((schedule, index) => (
                                <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group">
                                    <div className="flex items-center gap-4">
                                        <div className="text-center min-w-[80px]">
                                            <p className="text-sm font-bold text-slate-700">{schedule.time.split(' - ')[0]}</p>
                                            <p className="text-xs text-slate-500 font-medium">{schedule.time.split(' - ')[1]}</p>
                                        </div>
                                        <div className="h-10 w-px bg-slate-200"></div>
                                        <div>
                                            <p className="font-bold text-slate-800">{schedule.subject}</p>
                                            <p className="text-xs text-slate-500 font-medium">Class {schedule.class} • Room {schedule.room}</p>
                                        </div>
                                    </div>
                                    <Badge variant="info">Upcoming</Badge>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>

                {/* Quick Actions */}
                <Card title="Quick Actions" variant="elevated">
                    <div className="grid grid-cols-1 gap-4">
                        <button
                            onClick={() => navigate('/teacher/attendance')}
                            className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50 transition-all duration-300 group text-left"
                        >
                            <div className="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                ✅
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">Take Attendance</h4>
                                <p className="text-xs text-slate-500 mt-0.5">Mark attendance for your classes</p>
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/teacher/requisition')}
                            className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all duration-300 group text-left"
                        >
                            <div className="w-12 h-12 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                📋
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">New Requisition</h4>
                                <p className="text-xs text-slate-500 mt-0.5">Request supplies or equipment</p>
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/teacher/grievance')}
                            className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50 transition-all duration-300 group text-left"
                        >
                            <div className="w-12 h-12 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                📝
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800">Submit Grievance</h4>
                                <p className="text-xs text-slate-500 mt-0.5">Report issues or concerns</p>
                            </div>
                        </button>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pending Requisitions */}
                <Card title="Recent Requisitions" variant="elevated">
                    {pendingRequisitions.length === 0 ? (
                        <p className="text-center text-slate-400 py-8 italic">No recent requisitions</p>
                    ) : (
                        <div className="space-y-3">
                            {pendingRequisitions.map((req) => (
                                <div key={req.id} className="border border-slate-100 rounded-xl p-4 hover:border-indigo-100 transition-colors">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-bold text-slate-800">{req.item}</h4>
                                            <p className="text-xs text-slate-500 mt-1 line-clamp-1 font-medium">{req.description}</p>
                                            <div className="flex gap-2 mt-2">
                                                <Badge variant="info" size="sm">Qty: {req.quantity}</Badge>
                                                <Badge variant={req.urgency === 'High' ? 'danger' : req.urgency === 'Medium' ? 'warning' : 'default'} size="sm">
                                                    {req.urgency}
                                                </Badge>
                                            </div>
                                        </div>
                                        <Badge variant="pending">{req.status}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>

                {/* Pending Grievances */}
                <Card title="Recent Grievances" variant="elevated">
                    {pendingGrievances.length === 0 ? (
                        <p className="text-center text-slate-400 py-8 italic">No recent grievances</p>
                    ) : (
                        <div className="space-y-3">
                            {pendingGrievances.map((grievance) => (
                                <div key={grievance.id} className="border border-slate-100 rounded-xl p-4 hover:border-violet-100 transition-colors">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-bold text-slate-800">{grievance.subject}</h4>
                                            <p className="text-xs text-slate-500 mt-1 line-clamp-1 font-medium">{grievance.description}</p>
                                            <div className="flex gap-2 mt-2">
                                                <Badge variant="info" size="sm">{grievance.category}</Badge>
                                                <Badge variant={grievance.priority === 'High' ? 'danger' : grievance.priority === 'Medium' ? 'warning' : 'default'} size="sm">
                                                    {grievance.priority}
                                                </Badge>
                                            </div>
                                        </div>
                                        <Badge variant="pending">{grievance.status}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default TeacherDashboard;
