const express = require('express');
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// @route   GET /api/student/profile
// @desc    Get student profile
// @access  Private (Student)
router.get('/profile', roleMiddleware('student'), async (req, res) => {
    try {
        const [students] = await db.query(
            `SELECT s.*, u.name, u.email, u.phone, u.status, b.name as batch_name
             FROM students s
             JOIN users u ON s.user_id = u.id
             LEFT JOIN batches b ON s.batch_id = b.id
             WHERE s.user_id = ?`,
            [req.user.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student profile not found'
            });
        }

        res.json({
            success: true,
            student: students[0]
        });
    } catch (error) {
        console.error('Get student profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/student/attendance
// @desc    Get student attendance records
// @access  Private (Student)
router.get('/attendance', roleMiddleware('student'), async (req, res) => {
    try {
        const [students] = await db.query(
            'SELECT id FROM students WHERE user_id = ?',
            [req.user.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const studentId = students[0].id;

        const [attendance] = await db.query(
            `SELECT 
                a.*,
                DATE_FORMAT(a.date, '%Y-%m-%d') as date_str,
                u.name as marked_by_name
             FROM students_attendance a
             LEFT JOIN teachers t ON a.marked_by = t.id
             LEFT JOIN users u ON t.user_id = u.id
             WHERE a.student_id = ?
             ORDER BY a.date DESC, a.subject`,
            [studentId]
        );

        const totalClasses = attendance.length;
        const presentClasses = attendance.filter(a => a.status === 'present').length;
        const attendancePercentage = totalClasses > 0 ? ((presentClasses / totalClasses) * 100).toFixed(2) : 0;

        res.json({
            success: true,
            attendance,
            stats: {
                totalClasses,
                presentClasses,
                absentClasses: totalClasses - presentClasses,
                attendancePercentage
            }
        });
    } catch (error) {
        console.error('Get attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/student/fees
// @desc    Get student fee structure based on class and payment history
// @access  Private (Student)
router.get('/fees', roleMiddleware('student'), async (req, res) => {
    try {
        // Get student details including class
        const [students] = await db.query(
            'SELECT id, class FROM students WHERE user_id = ?',
            [req.user.id]
        );



        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const studentId = students[0].id;
        const studentClass = students[0].class;



        // Get class_id from classes table
        const [classData] = await db.query(
            'SELECT id FROM classes WHERE class_number = ?',
            [studentClass]
        );



        let feeStructure = null;
        if (classData.length > 0) {
            const classId = classData[0].id;

            // Get fee structure for student's class
            const [fees] = await db.query(
                'SELECT * FROM fee_structures WHERE class_id = ?',
                [classId]
            );



            if (fees.length > 0) {
                feeStructure = fees[0];
            }
        }

        // Get all fee records for payment info
        const [feeRecords] = await db.query(
            `SELECT fr.*, u.name as receiver_name 
             FROM fee_records fr 
             LEFT JOIN users u ON fr.received_by = u.id
             WHERE fr.student_id = ? 
             ORDER BY fr.payment_date DESC, fr.id DESC`,
            [studentId]
        );

        // Get payment history from fee_records table (Ledger entries)
        const [paymentRecords] = await db.query(
            `SELECT fr.id, fr.student_id, fr.paid_amount as amount, 
                    fr.payment_date, fr.payment_method, fr.transaction_id, 
                    fr.fee_type, u.name as receiver_name
             FROM fee_records fr 
             LEFT JOIN users u ON fr.received_by = u.id
             WHERE fr.student_id = ? AND fr.paid_amount > 0
             ORDER BY fr.payment_date DESC, fr.id DESC`,
            [studentId]
        );

        const payments = paymentRecords.map(payment => ({
            id: payment.id,
            student_id: payment.student_id,
            amount: payment.amount,
            // Use payment_date checking created_at as fallback if needed
            payment_date: payment.payment_date,
            payment_method: payment.payment_method || 'offline',
            transaction_id: payment.transaction_id || '-',
            received_by_name: payment.receiver_name || 'System',
            remarks: payment.fee_type || 'Fee Payment'
        }));

        // Calculate total amounts for aggregated view
        const totalPaid = feeRecords.reduce((sum, record) => sum + parseFloat(record.paid_amount || 0), 0);
        const totalBilled = feeRecords.reduce((sum, record) => sum + parseFloat(record.total_amount || 0), 0);
        const totalPending = totalBilled - totalPaid;

        const response = {
            success: true,
            feeStructure,
            feeRecords,
            feeRecord: { // aggregated object for frontend
                total_amount: totalBilled,
                paid_amount: totalPaid,
                pending_amount: totalPending
            },
            payments,
            totalPaid,
            studentClass
        };

        res.json(response);
    } catch (error) {
        console.error('Get fees error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/student/grievances
// @desc    Get student grievances
// @access  Private (Student)
router.get('/grievances', roleMiddleware('student'), async (req, res) => {
    try {
        const [students] = await db.query(
            'SELECT id FROM students WHERE user_id = ?',
            [req.user.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const studentId = students[0].id;

        const [grievances] = await db.query(
            'SELECT * FROM student_grievances WHERE student_id = ? ORDER BY submitted_date DESC',
            [studentId]
        );

        res.json({
            success: true,
            grievances
        });
    } catch (error) {
        console.error('Get grievances error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   POST /api/student/grievances
// @desc    Submit a new grievance
// @access  Private (Student)
router.post('/grievances', roleMiddleware('student'), async (req, res) => {
    try {
        const { subject, category, description, priority } = req.body;

        if (!subject || !category || !description) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const [students] = await db.query(
            'SELECT id FROM students WHERE user_id = ?',
            [req.user.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const studentId = students[0].id;

        const [result] = await db.query(
            `INSERT INTO student_grievances (student_id, subject, category, description, priority, submitted_date, status)
             VALUES (?, ?, ?, ?, ?, CURDATE(), 'Pending')`,
            [studentId, subject, category, description, priority || 'Medium']
        );

        res.status(201).json({
            success: true,
            message: 'Grievance submitted successfully',
            grievanceId: result.insertId
        });
    } catch (error) {
        console.error('Submit grievance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/student/announcements
// @desc    Get all announcements
// @access  Private (Student)
router.get('/announcements', roleMiddleware('student'), async (req, res) => {
    try {
        const [announcements] = await db.query(
            'SELECT * FROM announcements ORDER BY date DESC LIMIT 20'
        );

        res.json({
            success: true,
            announcements
        });
    } catch (error) {
        console.error('Get announcements error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});




// @route   GET /api/student/dashboard
// @desc    Get student dashboard data
// @access  Private (Student)
router.get('/dashboard', roleMiddleware('student'), async (req, res) => {
    try {
        // Get student details
        const [students] = await db.query(
            `SELECT s.*, u.name 
             FROM students s
             JOIN users u ON s.user_id = u.id
             WHERE s.user_id = ?`,
            [req.user.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const student = students[0];
        const studentId = student.id;
        const studentClass = student.class;

        // 1. Get Attendance Percentage
        const [attendance] = await db.query(
            'SELECT status FROM students_attendance WHERE student_id = ?',
            [studentId]
        );

        const totalClasses = attendance.length;
        const presentClasses = attendance.filter(a => a.status === 'present').length;
        const attendancePercentage = totalClasses > 0 ?
            ((presentClasses / totalClasses) * 100).toFixed(1) : 0;

        // 2. Get Pending Fees
        const [classData] = await db.query(
            'SELECT id FROM classes WHERE class_number = ?',
            [studentClass]
        );

        let pendingFees = 0;

        // Sum pending amount from ALL fee records (Aggregated: Total Billed - Total Paid)
        const [feeRecords] = await db.query(
            'SELECT total_amount, paid_amount FROM fee_records WHERE student_id = ?',
            [studentId]
        );

        if (feeRecords.length > 0) {
            const totalBilled = feeRecords.reduce((sum, record) => sum + parseFloat(record.total_amount || 0), 0);
            const totalPaid = feeRecords.reduce((sum, record) => sum + parseFloat(record.paid_amount || 0), 0);
            pendingFees = totalBilled - totalPaid;
        } else {
            // Fallback if no fee record: Total Fee is pending
            const [feeStructure] = await db.query(
                'SELECT total_fee FROM fee_structures WHERE class_id = ?',
                [classData[0].id]
            );
            if (feeStructure.length > 0) {
                pendingFees = parseFloat(feeStructure[0].total_fee);
            }
        }

        // 3. Get Grievances Count
        const [grievances] = await db.query(
            'SELECT COUNT(*) as count FROM grievances WHERE student_id = ?',
            [studentId]
        );
        const grievancesCount = grievances[0].count;

        // 4. Get Recent Announcements
        const [announcements] = await db.query(
            'SELECT * FROM announcements ORDER BY date DESC LIMIT 5'
        );

        // 5. Upcoming Events
        const [events] = await db.query(
            `SELECT COUNT(*) as count FROM announcements 
             WHERE category = 'Event' AND date >= CURDATE()`
        );
        const upcomingEvents = events[0].count;

        const dashboardData = {
            success: true,
            studentName: student.name,
            stats: {
                attendancePercentage: parseFloat(attendancePercentage),
                pendingFees: parseFloat(pendingFees).toFixed(2),
                upcomingEvents: upcomingEvents,
                submittedGrievances: grievancesCount,
                totalStudentsInClass: 0 // Placeholder, will be updated below
            },
            announcements: announcements.map(a => ({
                id: a.id,
                title: a.title,
                description: a.description,
                date: new Date(a.date).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                }),
                priority: a.priority === 'high' ? 'High' : a.priority === 'medium' ? 'Medium' : 'Low',
                category: a.category
            }))
        };

        // 6. Total Students in Class (Moved logic here for cleaner flow)
        const [classMates] = await db.query(
            'SELECT COUNT(*) as count FROM students WHERE class = ? AND section = ?',
            [studentClass, student.section]
        );
        dashboardData.stats.totalStudentsInClass = classMates[0].count;

        dashboardData.stats.totalStudentsInClass = classMates[0].count;

        // 7. Get Subjects from Timetable (New Requirement)
        const [subjects] = await db.query(
            `SELECT DISTINCT s.name, s.code 
             FROM timetable t 
             JOIN subjects s ON t.subject_id = s.id 
             WHERE t.class_number = ? AND t.section = ?
             ORDER BY s.name`,
            [studentClass, student.section]
        );
        dashboardData.subjects = subjects;

        res.json(dashboardData);

    } catch (error) {
        console.error('Get dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// ==================== ONLINE STUDY ROUTES ====================

// @route   GET /api/student/online-study/videos
// @desc    Get all study videos for students
// @access  Private (Student)
router.get('/online-study/videos', roleMiddleware('student'), async (req, res) => {
    try {
        const { subject_id, topic } = req.query;

        let query = `
            SELECT 
                v.*,
                s.name as subject_name
            FROM online_study_videos v
            LEFT JOIN subjects s ON v.subject_id = s.id
            WHERE 1=1
        `;
        const params = [];

        if (subject_id) {
            query += ' AND v.subject_id = ?';
            params.push(subject_id);
        }

        if (topic) {
            query += ' AND v.topic_name LIKE ?';
            params.push(`%${topic}%`);
        }

        query += ' ORDER BY v.created_at DESC';

        const [videos] = await db.query(query, params);
        res.json({
            success: true,
            videos
        });
    } catch (error) {
        console.error('Error fetching videos:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch videos',
            error: error.message
        });
    }
});

// @route   GET /api/student/online-study/subjects
// @desc    Get all subjects with videos
// @access  Private (Student)
router.get('/online-study/subjects', roleMiddleware('student'), async (req, res) => {
    try {
        const [subjects] = await db.query('SELECT id, name FROM subjects ORDER BY name');
        res.json({
            success: true,
            subjects
        });
    } catch (error) {
        console.error('Error fetching subjects:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch subjects',
            error: error.message
        });
    }
});

// ==================== STUDENT REQUISITION ROUTES ====================

// @route   GET /api/student/requisitions
// @desc    Get student requisitions
// @access  Private (Student)
router.get('/requisitions', roleMiddleware('student'), async (req, res) => {
    try {
        const [students] = await db.query(
            'SELECT id FROM students WHERE user_id = ?',
            [req.user.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const studentId = students[0].id;

        const [requisitions] = await db.query(
            'SELECT * FROM student_requisition WHERE student_id = ? ORDER BY submitted_date DESC',
            [studentId]
        );

        res.json({
            success: true,
            requisitions
        });
    } catch (error) {
        console.error('Get requisitions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   POST /api/student/requisitions
// @desc    Submit a new requisition
// @access  Private (Student)
router.post('/requisitions', roleMiddleware('student'), async (req, res) => {
    try {
        const { title, category, description, quantity, urgency } = req.body;

        if (!title || !category || !description) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const [students] = await db.query(
            'SELECT s.id, u.name, s.class FROM students s JOIN users u ON s.user_id = u.id WHERE s.user_id = ?',
            [req.user.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const student = students[0];

        const [result] = await db.query(
            `INSERT INTO student_requisition (student_id, student_name, class, title, category, description, quantity, urgency, submitted_date, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), 'Pending')`,
            [student.id, student.name, student.class, title, category, description, quantity || 1, urgency || 'Normal']
        );

        res.status(201).json({
            success: true,
            message: 'Requisition submitted successfully',
            requisitionId: result.insertId
        });
    } catch (error) {
        console.error('Submit requisition error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});



// @route   GET /api/student/library/books
// @desc    Get student's issued books
// @access  Private (Student)
router.get('/library/books', async (req, res) => {
    try {
        // 1. Get student ID
        const [students] = await db.query(
            'SELECT id FROM students WHERE user_id = ?',
            [req.user.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student record not found'
            });
        }

        const studentId = students[0].id;

        // 2. Get issued books
        const [books] = await db.query(
            `SELECT 
                ib.id,
                ib.issue_date,
                ib.due_date,
                ib.status,
                ib.fine_amount,
                lb.title,
                lb.author,
                lb.isbn,
                lb.category
             FROM library_issued_books ib
             JOIN library_books lb ON ib.book_id = lb.id
             WHERE ib.student_id = ?
             ORDER BY ib.issue_date DESC`,
            [studentId]
        );

        res.json({
            success: true,
            books
        });

    } catch (error) {
        console.error('Get student library books error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/student/timetable
// @desc    Get student's class timetable
// @access  Private (Student)
router.get('/timetable', async (req, res) => {
    try {
        // 1. Get student details (class & section)
        const [students] = await db.query(
            'SELECT class, section FROM students WHERE user_id = ?',
            [req.user.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student profile not found'
            });
        }

        const student = students[0];

        // 2. Get all time slots
        const [timeSlots] = await db.query(
            'SELECT * FROM time_slots ORDER BY start_time'
        );

        // 3. Get timetable entries for student's class
        const [timetable] = await db.query(
            `SELECT 
                tt.*,
                ts.slot_name,
                ts.start_time,
                ts.end_time,
                ts.is_break,
                s.name as subject_name,
                s.code as subject_code,
                u.name as teacher_name
            FROM timetable tt
            JOIN time_slots ts ON tt.time_slot_id = ts.id
            JOIN subjects s ON tt.subject_id = s.id
            LEFT JOIN teachers t ON tt.teacher_id = t.id
            LEFT JOIN users u ON t.user_id = u.id
            WHERE tt.class_number = ? AND tt.section = ?
            ORDER BY ts.start_time`,
            [student.class, student.section]
        );

        res.json({
            success: true,
            timetable,
            timeSlots,
            studentClass: {
                class: student.class,
                section: student.section
            }
        });

    } catch (error) {
        console.error('Get student timetable error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;