import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

const StudentAttendance = () => {
    const [attendanceData, setAttendanceData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState('month'); // 'month' or 'date'
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // Current month YYYY-MM
    const [selectedDate, setSelectedDate] = useState('');

    // Derived stats from filtered data
    const calculateStats = () => {
        const total = filteredAttendance.length;
        const present = filteredAttendance.filter(r => r.status === 'present').length;
        const percentage = total > 0 ? ((present / total) * 100).toFixed(2) : 0;
        return { total, present, percentage };
    };

    useEffect(() => {
        fetchAttendance();
    }, []);

    const fetchAttendance = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/api/student/attendance`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.data.success) {
                setAttendanceData(response.data.attendance);
            }
        } catch (error) {
            console.error('Error fetching attendance:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter logic
    const filteredAttendance = attendanceData.filter(record => {
        // Use date_str from backend which matches YYYY-MM-DD format
        if (filterType === 'total') {
            return true;
        } else if (filterType === 'month') {
            return record.date_str && record.date_str.startsWith(selectedMonth);
        } else {
            return selectedDate ? record.date_str === selectedDate : true;
        }
    });

    // Calculate subject-wise stats
    const subjects = [...new Set(attendanceData.map(r => r.subject))];

    // Helper to format date
    const formatDate = (dateString) => {
        if (!dateString) return '';
        // dateString is already YYYY-MM-DD (date_str from backend)
        const [year, month, day] = dateString.split('-');
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const displayStats = calculateStats();

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Loading attendance data...</div>;
    }

    return (

        <div className="space-y-6">
            {/* Header - Gradient Hero */}
            <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 md:p-8 text-white shadow-xl">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">My Attendance</h1>
                        <p className="text-emerald-100 mt-1">Track your daily presence and performance</p>
                    </div>
                    <div className="px-4 py-2 bg-white/20 backdrop-blur-md rounded-lg border border-white/10 shadow-lg flex items-center gap-2">
                        <span className="text-2xl">📅</span>
                        <div className="text-right">
                            <p className="text-xs text-emerald-50 uppercase font-bold tracking-wider">Today</p>
                            <p className="text-sm font-bold">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Overall Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Attendance Percentage Card */}
                <Card className={`relative overflow-hidden border-b-4 ${displayStats.percentage >= 75 ? 'border-b-emerald-500' : displayStats.percentage >= 50 ? 'border-b-yellow-500' : 'border-b-red-500'} hover:shadow-lg transition-transform hover:-translate-y-1`}>
                    <div className="p-2 relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">
                                {filterType === 'total' ? 'Overall Accuracy' : filterType === 'month' ? 'Monthly Accuracy' : 'Daily Accuracy'}
                            </p>
                            <div className="flex items-baseline gap-2">
                                <p className={`text-4xl font-bold ${displayStats.percentage >= 75 ? 'text-emerald-600' :
                                    displayStats.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'
                                    }`}>
                                    {displayStats.percentage}%
                                </p>
                            </div>
                        </div>
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-sm ${displayStats.percentage >= 75 ? 'bg-emerald-100 text-emerald-600' : displayStats.percentage >= 50 ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}`}>
                            📊
                        </div>
                    </div>
                </Card>

                {/* Total Classes Card */}
                <Card className="border-b-4 border-b-blue-500 hover:shadow-lg transition-transform hover:-translate-y-1">
                    <div className="p-2 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-blue-600 uppercase tracking-wider mb-1">Total Classes</p>
                            <p className="text-4xl font-bold text-gray-800">{displayStats.total}</p>
                        </div>
                        <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl shadow-sm">
                            📚
                        </div>
                    </div>
                </Card>

                {/* Attended Card */}
                <Card className="border-b-4 border-b-purple-500 hover:shadow-lg transition-transform hover:-translate-y-1">
                    <div className="p-2 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-purple-600 uppercase tracking-wider mb-1">Present</p>
                            <p className="text-4xl font-bold text-gray-800">{displayStats.present}</p>
                        </div>
                        <div className="w-14 h-14 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-2xl shadow-sm">
                            🎓
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:col-span-3 gap-6">
                {/* Attendance List (Filtered by Month) */}
                <div className="lg:col-span-2">
                    <Card className="overflow-hidden border-t-4 border-t-emerald-500" variant="elevated">
                        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">

                            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 text-lg">📝</span>
                                Attendance Log
                            </h3>

                            {/* Filter Section */}
                            <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3 w-full sm:w-auto">
                                {/* Toggle Pill */}
                                <div className="flex bg-gray-100 p-1 rounded-lg w-full sm:w-auto">
                                    <button
                                        onClick={() => setFilterType('total')}
                                        className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${filterType === 'total'
                                            ? 'bg-white text-emerald-600 shadow-sm'
                                            : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        Total
                                    </button>
                                    <button
                                        onClick={() => setFilterType('month')}
                                        className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${filterType === 'month'
                                            ? 'bg-white text-emerald-600 shadow-sm'
                                            : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        Month
                                    </button>
                                    <button
                                        onClick={() => setFilterType('date')}
                                        className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${filterType === 'date'
                                            ? 'bg-white text-emerald-600 shadow-sm'
                                            : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        Date
                                    </button>
                                </div>

                                {/* Date/Month Picker */}
                                {filterType === 'month' && (
                                    <input
                                        type="month"
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(e.target.value)}
                                        className="w-full sm:w-auto px-3 py-1.5 border border-gray-200 bg-gray-50 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                    />
                                )}
                                {filterType === 'date' && (
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        className="w-full sm:w-auto px-3 py-1.5 border border-gray-200 bg-gray-50 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                    />
                                )}
                            </div>
                        </div>

                        {filteredAttendance.length === 0 ? (
                            <div className="text-center py-12 bg-gray-50/50 rounded-xl border-2 border-dashed border-gray-200">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                                    📅
                                </div>
                                <p className="text-gray-900 font-semibold">No attendance records found</p>
                                <p className="text-sm text-gray-500 mt-1">
                                    {filterType === 'month'
                                        ? `No records for ${new Date(selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}`
                                        : filterType === 'date'
                                            ? (selectedDate ? `No records for ${new Date(selectedDate).toLocaleDateString()}` : 'Select a date to view records')
                                            : 'No attendance history available'
                                    }
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto rounded-xl border border-gray-200">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Subject</th>
                                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-100">
                                        {filteredAttendance.map((record, index) => (
                                            <tr key={index} className="hover:bg-emerald-50/30 transition-colors">
                                                <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {formatDate(record.date_str)}
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-600">
                                                    {record.subject}
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${record.status === 'present'
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                        }`}>
                                                        {record.status === 'present' ? '● Present' : '● Absent'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                </div>

                {/* Subject-wise Attendance (All Time) */}
                <div className="lg:col-span-1">
                    <Card title="Subject Performance" className="border-t-4 border-t-orange-500 h-full" variant="elevated">
                        <div className="space-y-6">
                            {subjects.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    <p>No subject data available</p>
                                </div>
                            ) : subjects.map((subject) => {
                                const subjectRecords = attendanceData.filter(r => r.subject === subject);
                                const subjectPresent = subjectRecords.filter(r => r.status === 'present').length;
                                const subjectTotal = subjectRecords.length;
                                const subjectPercentage = subjectTotal > 0 ? Math.round((subjectPresent / subjectTotal) * 100) : 0;

                                // Dynamic color class
                                const colorClass = subjectPercentage >= 75 ? 'bg-emerald-500' : subjectPercentage >= 50 ? 'bg-yellow-500' : 'bg-red-500';
                                const bgClass = subjectPercentage >= 75 ? 'bg-emerald-100' : subjectPercentage >= 50 ? 'bg-yellow-100' : 'bg-red-100';
                                const textClass = subjectPercentage >= 75 ? 'text-emerald-700' : subjectPercentage >= 50 ? 'text-yellow-700' : 'text-red-700';

                                return (
                                    <div key={subject} className="group">
                                        <div className="flex justify-between items-end mb-2">
                                            <span className="font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">{subject}</span>
                                            <div className="text-right">
                                                <span className={`text-sm font-bold ${textClass}`}>{subjectPercentage}%</span>
                                            </div>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden shadow-inner">
                                            <div
                                                className={`h-2.5 rounded-full transition-all duration-1000 ${colorClass}`}
                                                style={{ width: `${subjectPercentage}%` }}
                                            ></div>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1 text-right group-hover:text-gray-500 transition-colors">
                                            {subjectPresent}/{subjectTotal} sessions
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default StudentAttendance;
