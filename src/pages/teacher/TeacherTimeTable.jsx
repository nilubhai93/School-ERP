import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import html2canvas from 'html2canvas';

const TeacherTimeTable = () => {
    const [timetable, setTimetable] = useState([]);
    const [timeSlots, setTimeSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [teacherInfo, setTeacherInfo] = useState(null);
    const [isDownloading, setIsDownloading] = useState(false);

    const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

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
            const response = await axios.get(`${API_URL}/api/teacher/timetable`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.data.success) {
                setTimetable(response.data.timetable);
                setTimeSlots(response.data.timeSlots);
                setTeacherInfo(response.data.teacher);
            }
        } catch (error) {
            console.error('Error fetching timetable:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        const element = document.getElementById('timetable-capture');
        if (!element) return;

        setIsDownloading(true);
        try {
            const canvas = await html2canvas(element, {
                scale: 2,
                backgroundColor: '#ffffff',
                useCORS: true,
            });
            const dataUrl = canvas.toDataURL('image/jpeg', 1.0);
            const link = document.createElement('a');
            link.download = `Timetable-${teacherInfo?.name || 'Teacher'}.jpg`;
            link.href = dataUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Error downloading timetable:', error);
        } finally {
            setIsDownloading(false);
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Teacher Timetable</h1>
                    {teacherInfo && (
                        <div className="flex items-center gap-2 mt-2 text-sm">
                            <span className="font-semibold text-slate-700 text-lg">
                                {teacherInfo.name}
                            </span>
                            <span className="text-slate-400">-</span>
                            <span className="text-slate-500">
                                {timetable.length} classes assigned
                            </span>
                        </div>
                    )}
                </div>
                <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className={`flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm ${isDownloading ? 'opacity-75 cursor-wait' : ''}`}
                >
                    {isDownloading ? (
                        <>
                            <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                            <span>Saving...</span>
                        </>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                            <span>Download Timetable</span>
                        </>
                    )}
                </button>
            </div>

            <div id="timetable-capture">
                <Card className="p-0 overflow-hidden border border-slate-200 shadow-sm">
                    <div className="overflow-x-auto">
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
                                                                    <div style={{ marginTop: '4px' }}>
                                                                        <span
                                                                            style={{
                                                                                display: 'inline-block',
                                                                                height: '24px',
                                                                                lineHeight: '22px',
                                                                                padding: '0 8px',
                                                                                textAlign: 'center',
                                                                                verticalAlign: 'middle',
                                                                                backgroundColor: '#eff6ff',
                                                                                color: '#2563eb',
                                                                                border: '1px solid #bfdbfe',
                                                                                borderRadius: '4px',
                                                                                fontSize: '12px',
                                                                                fontWeight: '600',
                                                                                whiteSpace: 'nowrap',
                                                                                boxSizing: 'border-box'
                                                                            }}
                                                                        >
                                                                            {entry.class_number}-{entry.section}
                                                                        </span>
                                                                    </div>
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
        </div>
    );
};

export default TeacherTimeTable;