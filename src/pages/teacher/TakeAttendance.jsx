import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const TakeAttendance = () => {
    const [assignedClasses, setAssignedClasses] = useState([]);
    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [attendance, setAttendance] = useState({});
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [attendanceExists, setAttendanceExists] = useState(false);
    const [editMode, setEditMode] = useState(false);

    const today = new Date().toISOString().split('T')[0];
    const isPastDate = selectedDate < today;
    const isLocked = isPastDate && !editMode;

    // Fetch assigned classes on mount
    useEffect(() => {
        fetchAssignedClasses();
    }, []);

    // Fetch students when class is selected
    // Fetch students and attendance when class or date changes
    useEffect(() => {
        if (selectedClass) {
            const [classNumber, section] = selectedClass.split('-');
            loadClassData(classNumber, section);
        }
        // Reset edit mode when date changes
        setEditMode(false);
    }, [selectedClass, selectedDate]);

    const loadClassData = async (classNumber, section) => {
        setLoading(true);
        try {
            // 1. Fetch Students first
            const studentsData = await fetchStudents(classNumber, section);

            // 2. Then Fetch Attendance for the selected date
            if (studentsData && studentsData.length > 0) {
                await fetchExistingAttendance(classNumber, section, studentsData);
            }
            fetchSubjects(classNumber, section);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAssignedClasses = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/api/teacher/assigned-classes`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.data.success) {
                setAssignedClasses(response.data.classes);
                // Auto-select first class if available
                if (response.data.classes.length > 0) {
                    const firstClass = response.data.classes[0];
                    setSelectedClass(`${firstClass.class_number}-${firstClass.section}`);
                }
            }
        } catch (error) {
            console.error('Error fetching assigned classes:', error);
            alert('Failed to load assigned classes');
        }
    };

    const fetchSubjects = async (classNumber, section) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_URL}/api/teacher/subjects?classNumber=${classNumber}&section=${section}`,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success) {
                setSubjects(response.data.subjects);
                // Auto-select if only one subject
                if (response.data.subjects.length === 1) {
                    setSelectedSubject(response.data.subjects[0].name);
                } else {
                    setSelectedSubject('');
                }
            }
        } catch (error) {
            console.error('Error fetching subjects:', error);
        }
    };

    const fetchStudents = async (classNumber, section) => {
        // setLoading(true); // Handled by loadClassData now
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_URL}/api/teacher/students-by-class?classNumber=${classNumber}&section=${section}`,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success) {
                setStudents(response.data.students);
                // Initialize default attendance (all absent)
                const initialAttendance = {};
                response.data.students.forEach(student => {
                    initialAttendance[student.id] = 'absent';
                });
                setAttendance(initialAttendance);
                return response.data.students;
            }
        } catch (error) {
            console.error('Error fetching students:', error);
            alert('Failed to load students');
        }
        return null;
    };

    const fetchExistingAttendance = async (classNumber, section, currentStudents) => {
        try {
            const token = localStorage.getItem('token');
            // Use the GET /attendance/:date endpoint to get full details
            const response = await axios.get(
                `${API_URL}/api/teacher/attendance/${selectedDate}?classNumber=${classNumber}&section=${section}`,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success && response.data.attendance.length > 0) {
                setAttendanceExists(true);
                // Map fetched attendance to state
                const existingAttendance = {};
                // Pre-fill with default absent (or keep what fetchStudents set)
                // We overwrite with actual status found
                currentStudents.forEach(s => existingAttendance[s.id] = 'absent');

                response.data.attendance.forEach(record => {
                    existingAttendance[record.student_id] = record.status;
                });
                setAttendance(existingAttendance);
            } else {
                setAttendanceExists(false);
            }
        } catch (error) {
            console.error('Error fetching existing attendance:', error);
        }
    };

    const handleToggle = (studentId) => {
        setAttendance({
            ...attendance,
            [studentId]: attendance[studentId] === 'present' ? 'absent' : 'present',
        });
    };

    const handleMarkAll = (status) => {
        const newAttendance = {};
        students.forEach(student => {
            newAttendance[student.id] = status;
        });
        setAttendance(newAttendance);
    };


    const handleSubmit = async () => {
        console.log('\n========================================');
        console.log('🚀 ATTENDANCE SUBMISSION STARTED');
        console.log('========================================');

        // Step 1: Check date and edit mode
        console.log('\n1️⃣ Checking date...');
        console.log('   Selected Date:', selectedDate);
        console.log('   Today:', today);
        console.log('   Is Past Date?', isPastDate);
        console.log('   Edit Mode?', editMode);
        console.log('   Is Locked?', isLocked);

        if (isLocked) {
            console.log('   ❌ REJECTED: Past date is locked');
            alert('⚠️ Cannot submit attendance.\n\nPlease click the "Edit Attendance" button to unlock editing for past dates.');
            return;
        }
        console.log('   ✅ Date check passed');

        // Step 2: Check subject
        console.log('\n2️⃣ Checking subject...');
        console.log('   Subject:', selectedSubject);

        if (!selectedSubject) {
            console.log('   ❌ REJECTED: No subject selected');
            alert('Please select a subject');
            return;
        }
        console.log('   ✅ Subject check passed');

        // Step 3: Check if updating
        console.log('\n3️⃣ Checking if updating existing attendance...');
        console.log('   Attendance Exists?', attendanceExists);

        if (attendanceExists) {
            console.log('   ⚠️ Attendance already exists');
            const confirmUpdate = window.confirm(
                'Attendance for today has already been marked. Do you want to update it?'
            );
            console.log('   User confirmed update?', confirmUpdate);
            if (!confirmUpdate) {
                console.log('   ❌ User cancelled update');
                return;
            }
        }

        // Step 4: Prepare data
        console.log('\n4️⃣ Preparing submission data...');
        setSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            console.log('   Token exists?', !!token);
            console.log('   Token length:', token ? token.length : 0);

            // Prepare attendance data
            const attendanceData = students.map(student => ({
                studentId: student.id,
                status: attendance[student.id] || 'present',
                remarks: null
            }));

            console.log('   Number of students:', students.length);
            console.log('   Attendance data prepared:', attendanceData.length, 'records');
            console.log('   Sample record:', attendanceData[0]);

            const requestData = {
                date: selectedDate,
                subject: selectedSubject,
                attendanceData
            };

            console.log('\n   📦 Full Request Data:');
            console.log('   ', JSON.stringify(requestData, null, 2));

            // Step 5: Make API call
            console.log('\n5️⃣ Making API call...');
            console.log('   URL:', `${API_URL}/api/teacher/attendance`);
            console.log('   Method: POST');
            console.log('   Sending request...');

            const response = await axios.post(
                `${API_URL}/api/teacher/attendance`,
                requestData,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            console.log('\n6️⃣ Response received!');
            console.log('   Status:', response.status);
            console.log('   Success:', response.data.success);
            console.log('   Message:', response.data.message);
            console.log('   Full response:', response.data);

            if (response.data.success) {
                const presentCount = Object.values(attendance).filter(val => val === 'present').length;
                const absentCount = students.length - presentCount;

                console.log('\n7️⃣ Statistics:');
                console.log('   Total Students:', students.length);
                console.log('   Present:', presentCount);
                console.log('   Absent:', absentCount);

                alert(
                    `✅ Attendance submitted successfully!\n\n` +
                    `Date: ${selectedDate}\n` +
                    `Class: ${selectedClass}\n` +
                    `Subject: ${selectedSubject}\n` +
                    `Present: ${presentCount}\n` +
                    `Absent: ${absentCount}`
                );

                // Refresh attendance check
                console.log('\n8️⃣ Refreshing attendance status...');
                const [classNumber, section] = selectedClass.split('-');
                loadClassData(classNumber, section);

                console.log('\n========================================');
                console.log('✅ ATTENDANCE SUBMISSION COMPLETED');
                console.log('========================================\n');
            }
        } catch (error) {
            console.log('\n========================================');
            console.log('❌ ERROR OCCURRED');
            console.log('========================================');
            console.error('Error object:', error);
            console.error('Error message:', error.message);
            console.error('Error name:', error.name);

            if (error.response) {
                console.error('\n📡 Response Error:');
                console.error('   Status:', error.response.status);
                console.error('   Status Text:', error.response.statusText);
                console.error('   Data:', error.response.data);
                console.error('   Headers:', error.response.headers);
            } else if (error.request) {
                console.error('\n📡 Request Error (No Response):');
                console.error('   Request:', error.request);
                console.error('   This usually means backend is not running!');
            } else {
                console.error('\n⚠️ Other Error:');
                console.error('   Message:', error.message);
            }

            console.log('========================================\n');

            const errorMessage = error.response?.data?.message || 'Failed to submit attendance';
            alert('❌ Error: ' + errorMessage);
        } finally {
            setSubmitting(false);
            console.log('🏁 Submission process ended\n');
        }
    };

    const calculateStats = () => {
        if (isLocked && !attendanceExists) {
            return { presentCount: 0, absentCount: 0 };
        }
        const presentCount = Object.values(attendance).filter(val => val === 'present').length;
        const absentCount = students.length - presentCount;
        return { presentCount, absentCount };
    };

    const { presentCount, absentCount } = calculateStats();

    if (assignedClasses.length === 0 && !loading) {
        return (
            <div className="space-y-6">
                <Card>
                    <div className="text-center py-12">
                        <div className="text-6xl mb-4">📋</div>
                        <p className="text-gray-600 text-lg font-medium">No Classes Assigned</p>
                        <p className="text-sm text-gray-500 mt-2">
                            You don't have any classes assigned yet. Please contact the admin.
                        </p>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Filters */}
            <Card title="Select Class, Subject and Date" variant="elevated">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Class <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {assignedClasses.map((cls) => (
                                <option key={`${cls.class_number}-${cls.section}`} value={`${cls.class_number}-${cls.section}`}>
                                    {cls.class_name || `Class ${cls.class_number}`} - {cls.section_name || `Section ${cls.section}`}
                                    {cls.student_count > 0 && ` (${cls.student_count} students)`}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Subject <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={!selectedClass}
                        >
                            <option value="">Select Subject</option>
                            {subjects.map((subj) => (
                                <option key={subj.id} value={subj.name}>
                                    {subj.name} {subj.code ? `(${subj.code})` : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Date <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            max={today}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            ℹ️ You can only mark attendance for today
                        </p>
                    </div>
                </div>

                {isPastDate && !editMode && (
                    <div className="mt-4 bg-yellow-50 border-l-4 border-yellow-500 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                            <div className="flex items-start">
                                <div className="text-2xl mr-3">🔒</div>
                                <div>
                                    <p className="font-semibold text-yellow-800">Past Date Selected</p>
                                    <p className="text-sm text-yellow-700 mt-1">
                                        Attendance for past dates is locked by default.
                                        Click the button to unlock and edit attendance for this date.
                                    </p>
                                </div>
                            </div>
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() => setEditMode(true)}
                                className="ml-4 whitespace-nowrap"
                            >
                                ✏️ Edit Attendance
                            </Button>
                        </div>
                    </div>
                )}

                {isPastDate && editMode && (
                    <div className="mt-4 bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4">
                        <div className="flex items-start">
                            <div className="text-2xl mr-3">✏️</div>
                            <div>
                                <p className="font-semibold text-blue-800">Edit Mode Enabled</p>
                                <p className="text-sm text-blue-700 mt-1">
                                    You can now edit attendance for {selectedDate}. Make your changes and submit when ready.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {!isPastDate && attendanceExists && (
                    <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <p className="text-sm text-yellow-800">
                            ⚠️ <strong>Note:</strong> Attendance for today has already been marked.
                            You can update it by submitting again.
                        </p>
                    </div>
                )}
            </Card>

            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card variant="elevated">
                    <div className="text-center">
                        <p className="text-sm text-gray-600">Total Students</p>
                        <p className="text-4xl font-bold text-blue-600 mt-2">{students.length}</p>
                    </div>
                </Card>
                <Card variant="elevated">
                    <div className="text-center">
                        <p className="text-sm text-gray-600">Present</p>
                        <p className="text-4xl font-bold text-green-600 mt-2">{presentCount}</p>
                        <p className="text-xs text-gray-500 mt-1">
                            {students.length > 0 ? `${((presentCount / students.length) * 100).toFixed(1)}%` : '0%'}
                        </p>
                    </div>
                </Card>
                <Card variant="elevated">
                    <div className="text-center">
                        <p className="text-sm text-gray-600">Absent</p>
                        <p className="text-4xl font-bold text-red-600 mt-2">{absentCount}</p>
                        <p className="text-xs text-gray-500 mt-1">
                            {students.length > 0 ? `${((absentCount / students.length) * 100).toFixed(1)}%` : '0%'}
                        </p>
                    </div>
                </Card>
            </div>

            {/* Attendance List */}
            <Card
                title="Mark Attendance"
                subtitle={`${selectedClass ? `Class ${selectedClass}` : 'Select a class'} - ${selectedDate}`}
                variant="elevated"
            >
                {loading ? (
                    <div className="text-center py-12">
                        <div className="text-4xl mb-4">⏳</div>
                        <p className="text-gray-600">Loading students...</p>
                    </div>
                ) : students.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-6xl mb-4">👥</div>
                        <p className="text-gray-600">No students found in this class</p>
                        <p className="text-sm text-gray-500 mt-2">
                            There are no students enrolled in the selected class
                        </p>
                    </div>
                ) : (isLocked && !attendanceExists) ? (
                    <div className="text-center py-12">
                        <div className="text-6xl mb-4">📅</div>
                        <p className="text-gray-600 font-medium text-lg">No Attendance Taken</p>
                        <p className="text-sm text-gray-500 mt-2">
                            This class was not taken on {selectedDate}.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Bulk Actions */}
                        <div className="flex gap-3 mb-4">
                            <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleMarkAll('present')}
                                disabled={isLocked}
                            >
                                ✓ Mark All Present
                            </Button>
                            <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleMarkAll('absent')}
                                disabled={isLocked}
                            >
                                ✗ Mark All Absent
                            </Button>
                            {isLocked && (
                                <span className="text-sm text-red-600 flex items-center ml-2">
                                    🔒 Past attendance is locked
                                </span>
                            )}
                        </div>

                        {/* Student List */}
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                            {students.map((student) => (
                                <div
                                    key={student.id}
                                    className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${attendance[student.id] === 'present'
                                        ? 'border-green-200 bg-green-50'
                                        : 'border-red-200 bg-red-50'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                                            {student.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{student.name}</p>
                                            <p className="text-sm text-gray-600">
                                                Roll No: {student.roll_no} | Class: {student.class}-{student.section}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`text-sm font-medium ${attendance[student.id] === 'present' ? 'text-green-700' : 'text-red-700'
                                            }`}>
                                            {attendance[student.id] === 'present' ? 'Present ✓' : 'Absent ✗'}
                                        </span>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={attendance[student.id] === 'present'}
                                                onChange={() => handleToggle(student.id)}
                                                disabled={isLocked}
                                                className="sr-only peer"
                                            />
                                            <div className={`w-14 h-7 ${isLocked ? 'bg-gray-300 cursor-not-allowed' : 'bg-red-400'} peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all ${isLocked ? '' : 'peer-checked:bg-green-500'}`}></div>
                                        </label>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Submit Button */}
                        <div className="mt-6 flex gap-3">
                            <Button
                                variant="primary"
                                size="lg"
                                onClick={handleSubmit}
                                disabled={submitting || !selectedSubject || isLocked}
                                className="flex-1"
                            >
                                {isLocked
                                    ? '🔒 Locked - Click Edit Attendance'
                                    : submitting
                                        ? 'Submitting...'
                                        : attendanceExists
                                            ? isPastDate ? 'Update Past Attendance' : 'Update Today\'s Attendance'
                                            : 'Submit Attendance'}
                            </Button>
                            {!isPastDate && attendanceExists && (
                                <Button
                                    variant="secondary"
                                    size="lg"
                                    onClick={() => {
                                        const [classNumber, section] = selectedClass.split('-');
                                        loadClassData(classNumber, section);
                                    }}
                                >
                                    Reset
                                </Button>
                            )}
                        </div>


                    </>
                )}
            </Card>
        </div>
    );
};

export default TakeAttendance;