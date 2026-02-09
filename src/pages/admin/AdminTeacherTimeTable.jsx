import React, { useState, useEffect } from 'react';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';

const AdminTeacherTimeTable = () => {
    // Removed default '1', now defaults to empty string
    const [selectedTeacher, setSelectedTeacher] = useState('');
    const [teachers, setTeachers] = useState([]);
    const [timetable, setTimetable] = useState([]);
    const [timeSlots, setTimeSlots] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [classes, setClasses] = useState([]);
    const [sections, setSections] = useState([]); // <--- Add this line

    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedCell, setSelectedCell] = useState(null);

    const [classForm, setClassForm] = useState({
        class_number: '',
        section: '',
        subject_id: '',
        room_number: ''
    });

    // Note: Used for Adding Time Slots if you re-enable that feature later
    const [timeSlotForm, setTimeSlotForm] = useState({
        slot_name: '',
        start_time: '',
        end_time: '',
        is_break: false
    });

    const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

    // Helper function to format time to AM/PM without seconds
    const formatTime = (timeString) => {
        if (!timeString) return '';
        // timeString format: "HH:MM:SS" or "HH:MM"
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12; // Convert 0 to 12 for midnight, 13-23 to 1-11
        return `${displayHour}:${minutes} ${ampm}`;
    };

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        if (selectedTeacher) {
            fetchTeacherTimetable();
        } else {
            setTimetable([]);
        }
    }, [selectedTeacher]);

    const fetchInitialData = async () => {
        try {
            const token = localStorage.getItem('token');

            // Added sections fetch below
            const [teachersRes, timeSlotsRes, subjectsRes, classesRes, sectionsRes] = await Promise.all([
                fetch(`${API_URL}/api/admin/teachers`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${API_URL}/api/admin/time-slots`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${API_URL}/api/admin/subjects`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${API_URL}/api/admin/classes`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${API_URL}/api/admin/sections`, {  // <--- Add this
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            const teachersData = await teachersRes.json();
            const timeSlotsData = await timeSlotsRes.json();
            const subjectsData = await subjectsRes.json();
            const classesData = await classesRes.json();
            const sectionsData = await sectionsRes.json(); // <--- Add this

            if (teachersData.success) setTeachers(teachersData.teachers.filter(t => t.status === 'active'));
            if (timeSlotsData.success) setTimeSlots(timeSlotsData.timeSlots);
            if (subjectsData.success) setSubjects(subjectsData.subjects);
            if (classesData.success) setClasses(classesData.classes);
            if (sectionsData.success) setSections(sectionsData.sections); // <--- Add this
        } catch (error) {
            console.error('Error fetching initial data:', error);
        }
    };

    const fetchTeacherTimetable = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(
                `${API_URL}/api/admin/teacher/${selectedTeacher}`,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            const data = await response.json();
            if (data.success) setTimetable(data.timetable);
        } catch (error) {
            console.error('Error fetching teacher timetable:', error);
        }
    };

    const handleCellClick = (day, slot) => {
        if (slot.is_break) return;

        if (!selectedTeacher) {
            alert('Please select a teacher first');
            return;
        }

        const entry = getTimetableEntry(day, slot);
        setSelectedCell({ day, slot, entry });

        if (entry) {
            setClassForm({
                class_number: entry.class_number,
                section: entry.section,
                subject_id: entry.subject_id, // Map correctly to subject_id
                room_number: entry.room_number || ''
            });
        } else {
            setClassForm({ class_number: '', section: '', subject_id: '', room_number: '' });
        }

        setShowEditModal(true);
    };

    const handleSaveClass = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/teacher/assign`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    classNumber: classForm.class_number,
                    section: classForm.section,
                    // Convert 'MONDAY' to 'Monday' to match database enum
                    dayOfWeek: selectedCell.day.charAt(0).toUpperCase() + selectedCell.day.slice(1).toLowerCase(),
                    timeSlotId: selectedCell.slot.id,
                    subjectId: classForm.subject_id,
                    teacherId: selectedTeacher,
                    roomNumber: classForm.room_number
                })
            });

            const data = await response.json();
            if (data.success) {
                alert('✅ Assignment saved successfully!');
                setShowEditModal(false);
                fetchTeacherTimetable();
            } else {
                alert('❌ Failed to save: ' + (data.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error saving:', error);
            alert('❌ Failed to save assignment');
        }
    };

    const handleDeleteClass = async () => {
        if (!selectedCell?.entry?.id) return;
        if (!confirm('Are you sure you want to delete this assignment?')) return;

        try {
            const token = localStorage.getItem('token');
            // Updated endpoint to match admin.js router path
            const response = await fetch(`${API_URL}/api/admin/teacher/entry/${selectedCell.entry.id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await response.json();
            if (data.success) {
                alert('✅ Assignment deleted successfully!');
                setShowEditModal(false);
                fetchTeacherTimetable();
            } else {
                alert('❌ Failed to delete: ' + (data.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error deleting:', error);
            alert('❌ Failed to delete assignment');
        }
    };

    // Removed handleAddTimeSlot since button is hidden, but logic can stay if needed later

    const getTimetableEntry = (day, timeSlot) => {
        // Case-insensitive comparison to handle both 'MONDAY' and 'Monday'
        return timetable.find(
            entry => entry.day_of_week?.toUpperCase() === day.toUpperCase() && entry.time_slot_id === timeSlot.id
        );
    };

    const getSelectedTeacherName = () => {
        // Now checks real teachers state only
        const teacher = teachers.find(t => t.id === parseInt(selectedTeacher));
        return teacher ? teacher.name : '';
    };

    return (
        <div className="space-y-4 md:space-y-8 pb-8">
            {/* Header Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-500 to-pink-600 p-4 md:p-8 text-white shadow-xl md:shadow-2xl">
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-xl md:text-3xl font-bold tracking-tight">Teacher Time Table 👨‍🏫</h1>
                        <p className="mt-2 text-red-100 text-sm md:text-lg">
                            Manage teacher schedules and assignments.
                        </p>
                    </div>
                </div>
                {/* Decorative background circles */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white opacity-10 blur-3xl"></div>
                <div className="absolute bottom-0 right-20 -mb-20 w-60 h-60 rounded-full bg-red-400 opacity-20 blur-3xl"></div>
            </div>

            {/* Teacher Selector Toolbar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1 max-w-md">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Select Teacher</label>
                    <select
                        value={selectedTeacher}
                        onChange={(e) => setSelectedTeacher(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all cursor-pointer hover:bg-slate-100"
                    >
                        <option value="">Choose a teacher...</option>
                        {teachers.map(teacher => (
                            <option key={teacher.id} value={teacher.id}>
                                {teacher.name} - {teacher.subject}
                            </option>
                        ))}
                    </select>
                </div>
                {selectedTeacher && (
                    <div className="flex items-center gap-3 bg-red-50 px-4 py-3 rounded-lg border border-red-100">
                        <div className="p-2 bg-white rounded-full shadow-sm text-red-500">
                            👨‍🏫
                        </div>
                        <div>
                            <p className="text-xs text-red-600 font-bold uppercase tracking-wide">Selected Teacher</p>
                            <p className="font-bold text-red-900">{getSelectedTeacherName()}</p>
                            <p className="text-xs text-red-700">{timetable.length} classes assigned</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Timetable Card */}
            <Card variant="elevated" className="p-0 overflow-hidden border border-slate-200 shadow-md">
                {/* Table Header Wrapper for uniformity */}
                <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-4 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-32 border-r border-slate-200 bg-slate-50 sticky left-0 z-10">
                                    Time / Day
                                </th>
                                {days.map(day => (
                                    <th key={day} className="px-4 py-4 text-center text-xs font-bold text-slate-600 uppercase tracking-wider min-w-[150px] border-r border-slate-200 last:border-r-0">
                                        {day}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {timeSlots.length > 0 ? (
                                timeSlots.map((slot, index) => (
                                    <tr key={slot.id} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}>
                                        <td className="px-4 py-4 text-sm font-semibold text-center whitespace-nowrap border-r border-slate-200 sticky left-0 bg-white z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                                            {slot.is_break ? (
                                                <span className="px-2 py-1 text-xs font-bold text-amber-700 bg-amber-100 rounded">BREAK</span>
                                            ) : (
                                                <div className="flex flex-col gap-1 text-slate-600">
                                                    <span>{formatTime(slot.start_time)}</span>
                                                    <span className="text-xs text-slate-400">to</span>
                                                    <span>{formatTime(slot.end_time)}</span>
                                                </div>
                                            )}
                                        </td>

                                        {slot.is_break ? (
                                            <td colSpan={days.length} className="bg-amber-50/50 px-4 py-3 text-center">
                                                <div className="flex items-center justify-center gap-2 text-amber-700 font-bold tracking-[0.2em] opacity-70">
                                                    <span>☕</span> {slot.slot_name || 'RECESS'} <span>☕</span>
                                                </div>
                                            </td>
                                        ) : (
                                            days.map(day => {
                                                const entry = getTimetableEntry(day, slot);
                                                return (
                                                    <td
                                                        key={`${day}-${slot.id}`}
                                                        onClick={() => handleCellClick(day, slot)}
                                                        className={`px-2 py-2 border-r border-slate-100 last:border-r-0 transition-all duration-200 relative group h-28 align-top ${selectedTeacher
                                                                ? 'cursor-pointer hover:bg-blue-50/50'
                                                                : 'cursor-not-allowed opacity-50 bg-slate-50'
                                                            }`}
                                                    >
                                                        {/* Empty State / Hover Indicator */}
                                                        {selectedTeacher && !entry && (
                                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <span className="text-2xl text-blue-200 font-bold">+</span>
                                                            </div>
                                                        )}

                                                        {entry ? (
                                                            <div className="bg-white border border-red-100 shadow-sm rounded-lg p-2 h-full flex flex-col gap-1 group-hover:shadow-md group-hover:border-red-300 transition-all">
                                                                <div className="flex items-start justify-between gap-1">
                                                                    <span className="font-bold text-slate-800 text-sm line-clamp-2 leading-tight">
                                                                        {entry.subject_name}
                                                                    </span>
                                                                    <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-100 whitespace-nowrap">
                                                                        {entry.class_number}-{entry.section}
                                                                    </span>
                                                                </div>

                                                                {entry.room_number && (
                                                                    <div className="mt-auto flex items-center gap-1 text-xs text-slate-500 font-medium">
                                                                        <span>📍</span> {entry.room_number}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <div className="h-full w-full flex items-center justify-center">
                                                                <span className="text-slate-100 text-2xl">•</span>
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
                                    <td colSpan={days.length + 1} className="px-4 py-16 text-center text-slate-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <span className="text-4xl opacity-50">📅</span>
                                            <p className="font-medium text-lg">No time slots found</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Info Message when no teacher selected */}
            {!selectedTeacher && timeSlots.length > 0 && (
                <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-dashed border-slate-300 text-center shadow-sm">
                    <div className="bg-red-50 p-6 rounded-full mb-4">
                        <span className="text-4xl">👨‍🏫</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800">Assign Classes</h3>
                    <p className="text-slate-500 mt-2 max-w-sm">
                        Select a teacher from the dropdown above to view their schedule and assign classes.
                    </p>
                    <div className="mt-6 flex gap-2">
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">Click cells to assign</span>
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">Click assignments to edit</span>
                    </div>
                </div>
            )}

            {/* Edit/Delete Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all duration-300">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform scale-100 transition-all">
                        {/* Modal Header */}
                        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                {selectedCell?.entry ? '✏️ Edit Assignment' : '➕ Assign Class'}
                            </h2>
                            <button
                                onClick={() => setShowEditModal(false)}
                                className="text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full p-1 transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>

                        {/* Context Info */}
                        <div className="bg-blue-50 px-6 py-3 flex justify-between items-center text-sm border-b border-blue-100">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-blue-700">Day:</span>
                                <span className="text-blue-900">{selectedCell?.day}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-blue-700">Time:</span>
                                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs font-bold">
                                    {selectedCell?.slot?.start_time} - {selectedCell?.slot?.end_time}
                                </span>
                            </div>
                        </div>

                        <form onSubmit={handleSaveClass} className="p-6 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Class *</label>
                                    <select
                                        value={classForm.class_number}
                                        onChange={(e) => setClassForm({ ...classForm, class_number: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                        required
                                    >
                                        <option value="">Select Class</option>
                                        {[...new Set(classes.map(cls => cls.class_number))].sort((a, b) => a - b).map(classNum => (
                                            <option key={classNum} value={classNum}>Class {classNum}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Section *</label>
                                    <select
                                        value={classForm.section}
                                        onChange={(e) => setClassForm({ ...classForm, section: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                        required
                                    >
                                        <option value="">Select Section</option>
                                        {sections.map(section => (
                                            <option key={section.id} value={section.code}>{section.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Subject *</label>
                                <select
                                    value={classForm.subject_id}
                                    onChange={(e) => setClassForm({ ...classForm, subject_id: e.target.value })}
                                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    required
                                >
                                    <option value="">Select Subject</option>
                                    {subjects.map(subject => (
                                        <option key={subject.id} value={subject.id}>{subject.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Room Number <span className="text-slate-400 font-normal">(Optional)</span></label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-slate-400">🚪</span>
                                    <input
                                        type="text"
                                        value={classForm.room_number}
                                        onChange={(e) => setClassForm({ ...classForm, room_number: e.target.value })}
                                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                        placeholder="e.g., 101, Lab A"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4 mt-2">
                                {selectedCell?.entry && (
                                    <button
                                        type="button"
                                        onClick={handleDeleteClass}
                                        className="px-4 py-2.5 bg-red-50 text-red-600 font-semibold rounded-lg hover:bg-red-100 transition-colors mr-auto border border-red-200"
                                    >
                                        🗑️ Delete
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="px-5 py-2.5 bg-white border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg transform active:scale-95 duration-200"
                                >
                                    {selectedCell?.entry ? 'Save Changes' : 'Assign Class'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminTeacherTimeTable;