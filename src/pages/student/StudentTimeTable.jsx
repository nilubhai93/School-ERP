import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import html2canvas from 'html2canvas';

const StudentTimeTable = () => {
    const [timetable, setTimetable] = useState([]);
    const [timeSlots, setTimeSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [classInfo, setClassInfo] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());
    const timetableRef = useRef(null);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Update current time every minute
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 60000); // Update every minute

        return () => clearInterval(timer);
    }, []);

    // Get current day of week
    const getCurrentDay = () => {
        const dayIndex = currentTime.getDay(); // 0 = Sunday, 1 = Monday, etc.
        if (dayIndex === 0) return null; // Sunday
        return days[dayIndex - 1]; // Adjust for our days array
    };

    // Check if a time slot is the current period
    const isCurrentPeriod = (slot) => {
        const now = currentTime;
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        const currentTimeInMinutes = currentHour * 60 + currentMinute;

        // Parse slot start and end times
        const [startHour, startMinute] = slot.start_time.split(':').map(Number);
        const [endHour, endMinute] = slot.end_time.split(':').map(Number);

        const slotStartInMinutes = startHour * 60 + startMinute;
        const slotEndInMinutes = endHour * 60 + endMinute;

        return currentTimeInMinutes >= slotStartInMinutes && currentTimeInMinutes < slotEndInMinutes;
    };

    // Helper function to format time to AM/PM same as admin
    const formatTime = (timeString) => {
        if (!timeString) return '';
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    useEffect(() => {
        fetchTimetable();
    }, []);

    const fetchTimetable = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/api/student/timetable`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.data.success) {
                setTimetable(response.data.timetable);
                setTimeSlots(response.data.timeSlots || []);
                setClassInfo(response.data.studentClass); // Note: backend returns studentClass
            }
        } catch (error) {
            console.error('Error fetching timetable:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        if (!timetableRef.current) return;

        try {
            const canvas = await html2canvas(timetableRef.current, {
                backgroundColor: '#ffffff',
                scale: 2 // Higher quality
            });
            const dataUrl = canvas.toDataURL('image/jpeg', 1.0);
            const link = document.createElement('a');
            link.download = `timetable-${classInfo?.class || 'student'}-${new Date().toISOString().split('T')[0]}.jpg`;
            link.href = dataUrl;
            link.click();
        } catch (error) {
            console.error('Error downloading timetable:', error);
        }
    };

    const getTimetableEntry = (day, timeSlot) => {
        return timetable.find(
            entry => entry.day_of_week?.toUpperCase() === day.toUpperCase() && entry.time_slot_id === timeSlot.id
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-slate-600">Loading timetable...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Class Time Table</h1>
                    {classInfo && (
                        <div className="flex items-center gap-2 mt-2 text-sm">
                            <span className="font-semibold text-slate-700 text-lg">
                                Class {classInfo.class}-{classInfo.section}
                            </span>
                        </div>
                    )}
                </div>
                <button
                    onClick={handleDownload}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download JPG
                </button>
            </div>

            <Card className="p-0 overflow-hidden border border-slate-200 shadow-sm">
                <div className="overflow-x-auto" ref={timetableRef}>
                    <table className="min-w-full border-collapse">
                        <thead>
                            <tr className="bg-white border-b border-slate-200">
                                <th className="border border-slate-200 px-4 py-3 text-left font-semibold text-slate-700 text-sm w-32 sticky left-0 bg-white z-10">
                                    TIME / DAY
                                </th>
                                {days.map(day => (
                                    <th key={day} className="border border-slate-200 px-4 py-3 text-center font-semibold text-slate-700 text-sm min-w-[140px]">
                                        {day}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {timeSlots.length > 0 ? (
                                timeSlots.map((slot, index) => (
                                    <tr key={slot.id} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                                        <td className="border border-slate-200 px-4 py-4 text-sm text-slate-700 text-center bg-slate-50 font-medium sticky left-0 z-10">
                                            {slot.is_break ? (
                                                <span className="text-orange-600 font-bold">BREAK</span>
                                            ) : (
                                                <div>{formatTime(slot.start_time)} - {formatTime(slot.end_time)}</div>
                                            )}
                                        </td>

                                        {slot.is_break ? (
                                            <td colSpan={days.length} className="border border-slate-200 bg-orange-50 text-center text-orange-700 font-semibold text-sm py-4">
                                                {slot.slot_name}
                                            </td>
                                        ) : (
                                            days.map(day => {
                                                const entry = getTimetableEntry(day, slot);
                                                return (
                                                    <td
                                                        key={`${day}-${slot.id}`}
                                                        className="border border-slate-200 px-3 py-4 transition-all hover:bg-slate-50"
                                                        style={{ minHeight: '90px', verticalAlign: 'top' }}
                                                    >
                                                        {entry ? (
                                                            <div className="space-y-1.5 flex flex-col items-start">
                                                                <div className="font-semibold text-slate-900 text-sm text-left">
                                                                    {entry.subject_name}
                                                                </div>

                                                                {entry.teacher_name && (
                                                                    <div className="text-xs text-slate-500 flex items-center gap-1">
                                                                        <span>👤</span> {entry.teacher_name}
                                                                    </div>
                                                                )}
                                                                {entry.room_number && (
                                                                    <div className="text-xs text-slate-500 flex items-center gap-1">
                                                                        <span>📍</span> {entry.room_number || 'N/A'}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <div className="text-center text-slate-300 text-xl py-2">
                                                                -
                                                            </div>
                                                        )}
                                                    </td>
                                                );
                                            })
                                        )}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={days.length + 1} className="border border-slate-200 px-4 py-12 text-center">
                                        <div className="text-slate-400">
                                            <p className="text-lg font-medium mb-2">No time slots configured</p>
                                            <p className="text-sm">Please ask admin to configure time slots.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default StudentTimeTable;
