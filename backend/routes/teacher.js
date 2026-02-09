const express = require('express');
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and teacher role
router.use(authMiddleware);
router.use(roleMiddleware('teacher'));

// @route   GET /api/teacher/profile
// @desc    Get teacher profile
// @access  Private (Teacher)
router.get('/profile', async (req, res) => {
    try {
        const [teachers] = await db.query(
            `SELECT t.*, t.date_of_birth, t.gender, t.emergency_contact, u.name, u.email, u.phone, u.status
       FROM teachers t
       JOIN users u ON t.user_id = u.id
       WHERE t.user_id = ?`,
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher profile not found'
            });
        }

        // Get assigned classes
        const [classes] = await db.query(
            'SELECT class, section FROM teacher_classes WHERE teacher_id = ?',
            [teachers[0].id]
        );

        res.json({
            success: true,
            teacher: {
                ...teachers[0],
                classes: classes.map(c => `${c.class}-${c.section}`)
            }
        });
    } catch (error) {
        console.error('Get teacher profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/teacher/students
// @desc    Get students for teacher's classes
// @access  Private (Teacher)
router.get('/students', async (req, res) => {
    try {
        const [teachers] = await db.query(
            'SELECT id FROM teachers WHERE user_id = ?',
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacherId = teachers[0].id;

        // Get teacher's classes
        const [classes] = await db.query(
            'SELECT class, section FROM teacher_classes WHERE teacher_id = ?',
            [teacherId]
        );

        if (classes.length === 0) {
            return res.json({
                success: true,
                students: []
            });
        }

        // Build query for students in these classes
        const classConditions = classes.map(() => '(s.class = ? AND s.section = ?)').join(' OR ');
        const classParams = classes.flatMap(c => [c.class, c.section]);

        const [students] = await db.query(
            `SELECT s.id, s.roll_no, u.name, s.class, s.section, u.email, u.phone
       FROM students s
       JOIN users u ON s.user_id = u.id
       WHERE ${classConditions}
       ORDER BY s.class, s.section, s.roll_no`,
            classParams
        );

        res.json({
            success: true,
            students
        });
    } catch (error) {
        console.error('Get students error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/teacher/attendance
// @desc    Mark attendance (only for today)
// @access  Private (Teacher)
router.post('/attendance', async (req, res) => {
    console.log('\n========================================');
    console.log('📝 ATTENDANCE SUBMISSION STARTED');
    console.log('========================================');
    console.log('⏰ Timestamp:', new Date().toISOString());

    try {
        console.log('\n1️⃣ VALIDATING REQUEST DATA...');
        const { date, subject, attendanceData } = req.body;

        console.log('   📅 Date:', date);
        console.log('   📚 Subject:', subject);
        console.log('   👥 Number of students:', attendanceData ? attendanceData.length : 0);
        console.log('   📦 Attendance Data:', JSON.stringify(attendanceData, null, 2));

        if (!date || !subject || !attendanceData || !Array.isArray(attendanceData)) {
            console.log('   ❌ VALIDATION FAILED - Missing required fields');
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }
        console.log('   ✅ Validation passed');

        console.log('\n2️⃣ CHECKING DATE...');
        const today = new Date().toISOString().split('T')[0];
        console.log('   📅 Today:', today);
        console.log('   📅 Submitted:', date);
        console.log('   ✅ Date validation passed (past dates allowed for editing)');

        console.log('\n3️⃣ FETCHING TEACHER INFO...');
        console.log('   🔑 User ID from token:', req.user.id);

        const [teachers] = await db.query(
            'SELECT id FROM teachers WHERE user_id = ?',
            [req.user.id]
        );

        console.log('   📊 Query result:', teachers);
        console.log('   🔢 Teachers found:', teachers.length);

        if (teachers.length === 0) {
            console.log('   ❌ TEACHER NOT FOUND');
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacherId = teachers[0].id;
        console.log('   ✅ Teacher ID:', teacherId);

        console.log('\n4️⃣ PREPARING DATA FOR INSERT...');
        const values = attendanceData.map(record => {
            const row = [
                record.studentId,
                date,
                subject,
                record.status,
                teacherId,
                record.remarks || null
            ];
            console.log('   📝 Row:', row);
            return row;
        });

        console.log('   📦 Total rows to insert:', values.length);
        console.log('   📋 All values:', JSON.stringify(values, null, 2));

        console.log('\n5️⃣ EXECUTING DATABASE INSERT...');
        console.log('   🗄️  Table: students_attendance');
        console.log('   📝 SQL: INSERT INTO students_attendance...');

        const result = await db.query(
            `INSERT INTO students_attendance (student_id, date, subject, status, marked_by, remarks)
             VALUES ?
             ON DUPLICATE KEY UPDATE 
                 status = VALUES(status), 
                 remarks = VALUES(remarks),
                 updated_at = CURRENT_TIMESTAMP`,
            [values]
        );

        console.log('   ✅ DATABASE OPERATION SUCCESSFUL');
        console.log('   📊 Result:', result);
        console.log('   🔢 Affected rows:', result[0].affectedRows);
        console.log('   🆔 Insert ID:', result[0].insertId);

        console.log('\n6️⃣ SENDING SUCCESS RESPONSE...');
        const response = {
            success: true,
            message: 'Attendance marked successfully'
        };
        console.log('   📤 Response:', response);

        res.json(response);

        console.log('\n========================================');
        console.log('✅ ATTENDANCE SUBMISSION COMPLETED');
        console.log('========================================\n');

    } catch (error) {
        console.log('\n========================================');
        console.log('❌ ERROR OCCURRED');
        console.log('========================================');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error code:', error.code);
        console.error('Error SQL:', error.sql);
        console.error('Full error:', error);
        console.error('Stack trace:', error.stack);
        console.log('========================================\n');

        res.status(500).json({
            success: false,
            message: 'Server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   GET /api/teacher/attendance/:date
// @desc    Get attendance for a specific date
// @access  Private (Teacher)
router.get('/attendance/:date', async (req, res) => {
    try {
        const { date } = req.params;
        const { classNumber, section } = req.query;

        const [teachers] = await db.query(
            'SELECT id FROM teachers WHERE user_id = ?',
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacherId = teachers[0].id;

        let query = `
            SELECT 
                a.*,
                s.roll_no,
                u.name as student_name,
                s.class,
                s.section
            FROM students_attendance a
            JOIN students s ON a.student_id = s.id
            JOIN users u ON s.user_id = u.id
            WHERE a.date = ? AND a.marked_by = ?
        `;

        const params = [date, teacherId];

        if (classNumber && section) {
            query += ' AND s.class = ? AND s.section = ?';
            params.push(classNumber, section);
        }

        query += ' ORDER BY s.class, s.section, s.roll_no';

        const [attendance] = await db.query(query, params);

        res.json({
            success: true,
            attendance
        });

    } catch (error) {
        console.error('Get attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/teacher/attendance-summary
// @desc    Get attendance summary for teacher's classes
// @access  Private (Teacher)
router.get('/attendance-summary', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const [teachers] = await db.query(
            'SELECT id FROM teachers WHERE user_id = ?',
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacherId = teachers[0].id;

        let query = `
            SELECT 
                s.class,
                s.section,
                a.date,
                COUNT(*) as total_students,
                SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_count,
                SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_count,
                SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late_count
            FROM students_attendance a
            JOIN students s ON a.student_id = s.id
            WHERE a.marked_by = ?
        `;

        const params = [teacherId];

        if (startDate && endDate) {
            query += ' AND a.date BETWEEN ? AND ?';
            params.push(startDate, endDate);
        }

        query += ' GROUP BY s.class, s.section, a.date ORDER BY a.date DESC, s.class, s.section';

        const [summary] = await db.query(query, params);

        res.json({
            success: true,
            summary
        });

    } catch (error) {
        console.error('Get attendance summary error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/teacher/assigned-classes
// @desc    Get classes assigned to the teacher from timetable
// @access  Private (Teacher)
router.get('/assigned-classes', async (req, res) => {
    try {
        const [teachers] = await db.query(
            'SELECT id FROM teachers WHERE user_id = ?',
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacherId = teachers[0].id;

        // Get unique class-section combinations from timetable
        const [classes] = await db.query(
            `SELECT DISTINCT 
                tt.class_number,
                tt.section,
                c.name as class_name,
                sec.name as section_name,
                COUNT(DISTINCT s.id) as student_count
            FROM timetable tt
            LEFT JOIN classes c ON tt.class_number = c.class_number
            LEFT JOIN sections sec ON tt.section = sec.code
            LEFT JOIN students s ON s.class = tt.class_number AND s.section = tt.section
            WHERE tt.teacher_id = ?
            GROUP BY tt.class_number, tt.section, c.name, sec.name
            ORDER BY tt.class_number, tt.section`,
            [teacherId]
        );

        res.json({
            success: true,
            classes
        });

    } catch (error) {
        console.error('Get assigned classes error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/teacher/students-by-class
// @desc    Get students for a specific class and section
// @access  Private (Teacher)
router.get('/students-by-class', async (req, res) => {
    try {
        const { classNumber, section } = req.query;

        if (!classNumber || !section) {
            return res.status(400).json({
                success: false,
                message: 'Please provide class number and section'
            });
        }

        // Get students for the specified class and section
        const [students] = await db.query(
            `SELECT 
                s.id,
                s.roll_no,
                s.class,
                s.section,
                u.name,
                u.email,
                u.phone
            FROM students s
            JOIN users u ON s.user_id = u.id
            WHERE s.class = ? AND s.section = ?
            ORDER BY s.roll_no`,
            [classNumber, section]
        );

        res.json({
            success: true,
            students
        });

    } catch (error) {
        console.error('Get students by class error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/teacher/attendance-check
// @desc    Check if attendance already exists for date and class
// @access  Private (Teacher)
router.get('/attendance-check', async (req, res) => {
    try {
        const { date, classNumber, section } = req.query;

        if (!date || !classNumber || !section) {
            return res.status(400).json({
                success: false,
                message: 'Please provide date, class number and section'
            });
        }

        // Check if attendance exists
        const [attendance] = await db.query(
            `SELECT DISTINCT a.date
            FROM students_attendance a
            JOIN students s ON a.student_id = s.id
            WHERE a.date = ? AND s.class = ? AND s.section = ?
            LIMIT 1`,
            [date, classNumber, section]
        );

        res.json({
            success: true,
            exists: attendance.length > 0
        });

    } catch (error) {
        console.error('Check attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/teacher/subjects
// @desc    Get subjects taught by the teacher
// @access  Private (Teacher)
router.get('/subjects', async (req, res) => {
    try {
        const [teachers] = await db.query(
            'SELECT id FROM teachers WHERE user_id = ?',
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacherId = teachers[0].id;
        const { classNumber, section } = req.query;

        // Get unique subjects from timetable
        let query = `SELECT DISTINCT 
                s.id,
                s.name,
                s.code
            FROM timetable tt
            JOIN subjects s ON tt.subject_id = s.id
            WHERE tt.teacher_id = ?`;

        const params = [teacherId];

        if (classNumber && section) {
            query += ' AND tt.class_number = ? AND tt.section = ?';
            params.push(classNumber, section);
        }

        query += ' ORDER BY s.name';

        const [subjects] = await db.query(query, params);

        res.json({
            success: true,
            subjects
        });

    } catch (error) {
        console.error('Get subjects error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/teacher/requisitions
// @desc    Create a new requisition
// @access  Private (Teacher)
router.post('/requisitions', async (req, res) => {
    try {
        const { item, quantity, description, urgency, category } = req.body;

        const [teachers] = await db.query(
            'SELECT t.id, u.name FROM teachers t JOIN users u ON t.user_id = u.id WHERE t.user_id = ?',
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacher = teachers[0];

        const [result] = await db.query(
            `INSERT INTO teachers_requisition 
             (teacher_id, teacher_name, item, quantity, description, urgency, category, submitted_date, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE(), 'Pending')`,
            [teacher.id, teacher.name, item, quantity, description, urgency, category]
        );

        res.json({
            success: true,
            message: 'Requisition created successfully',
            id: result.insertId
        });
    } catch (error) {
        console.error('Create requisition error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create requisition'
        });
    }
});

// @route   GET /api/teacher/requisitions/:teacherId
// @desc    Get all requisitions for a teacher
// @access  Private (Teacher)
router.get('/requisitions/:teacherId', async (req, res) => {
    try {
        const [results] = await db.query(
            'SELECT * FROM teachers_requisition WHERE teacher_id = ? ORDER BY created_at DESC',
            [req.params.teacherId]
        );
        res.json(results);
    } catch (error) {
        console.error('Get requisitions error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch requisitions'
        });
    }
});

// @route   GET /api/teacher/my-requisitions
// @desc    Get all requisitions for the logged-in teacher
// @access  Private (Teacher)
router.get('/my-requisitions', async (req, res) => {
    try {
        const [teachers] = await db.query(
            'SELECT t.id FROM teachers t JOIN users u ON t.user_id = u.id WHERE t.user_id = ?',
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacherId = teachers[0].id;

        const [results] = await db.query(
            'SELECT * FROM teachers_requisition WHERE teacher_id = ? ORDER BY submitted_date DESC',
            [teacherId]
        );
        res.json(results);
    } catch (error) {
        console.error('Get my requisitions error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch requisitions'
        });
    }
});

// @route   GET /api/debug/teachers
// @desc    Get all teachers for debugging
router.get('/debug/teachers', async (req, res) => {
    try {
        const [teachers] = await db.query('SELECT * FROM teachers');
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== TEACHER GRIEVANCE ROUTES ====================

// @route   GET /api/teacher/grievances
// @desc    Get teacher grievances
// @access  Private (Teacher)
router.get('/grievances', async (req, res) => {
    try {
        const [teachers] = await db.query(
            'SELECT t.id, u.name FROM teachers t JOIN users u ON t.user_id = u.id WHERE t.user_id = ?',
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacherId = teachers[0].id;

        const [grievances] = await db.query(
            'SELECT * FROM teacher_grievance WHERE teacher_id = ? ORDER BY submitted_date DESC',
            [teacherId]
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

// @route   POST /api/teacher/grievances
// @desc    Submit a new grievance
// @access  Private (Teacher)
router.post('/grievances', async (req, res) => {
    try {
        const { subject, category, description, priority } = req.body;

        if (!subject || !category || !description) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const [teachers] = await db.query(
            'SELECT t.id, u.name FROM teachers t JOIN users u ON t.user_id = u.id WHERE t.user_id = ?',
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacher = teachers[0];

        const [result] = await db.query(
            `INSERT INTO teacher_grievance (teacher_id, teacher_name, department, subject, category, description, priority, submitted_date, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE(), 'Pending')`,
            [teacher.id, teacher.name, teacher.department || '', subject, category, description, priority || 'Medium']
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





// @route   GET /api/teacher/dashboard-stats
// @desc    Get aggregated stats for teacher dashboard
// @access  Private (Teacher)
router.get('/dashboard-stats', async (req, res) => {
    try {
        // 1. Get Teacher ID and Name
        const [teachers] = await db.query(
            'SELECT t.id, u.name FROM teachers t JOIN users u ON t.user_id = u.id WHERE t.user_id = ?',
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacher = teachers[0];

        // 2. Get Today's Schedule
        const [schedule] = await db.query(`
            SELECT 
                ts.start_time, ts.end_time,
                s.name as subject,
                tt.class_number,
                tt.section,
                tt.room_number
            FROM timetable tt
            JOIN time_slots ts ON tt.time_slot_id = ts.id
            JOIN subjects s ON tt.subject_id = s.id
            WHERE tt.teacher_id = ? 
            AND tt.day_of_week = DAYNAME(CURDATE())
            ORDER BY ts.start_time
        `, [teacher.id]);

        // 3. Get Total Students (from assigned classes)
        const [studentCount] = await db.query(`
            SELECT COUNT(DISTINCT s.id) as total
            FROM students s
            JOIN teacher_classes tc ON s.class = tc.class AND s.section = tc.section
            WHERE tc.teacher_id = ?
        `, [teacher.id]);

        // 4. Get Attendance Rate (Last 30 days)
        const [attendanceStats] = await db.query(`
            SELECT 
                COUNT(*) as total_records,
                SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_count
            FROM students_attendance
            WHERE marked_by = ?
            AND date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        `, [teacher.id]);

        const attendanceRate = attendanceStats[0].total_records > 0
            ? (attendanceStats[0].present_count / attendanceStats[0].total_records) * 100
            : 0;

        // 5. Get Pending Requisitions
        const [requisitionStats] = await db.query(`
            SELECT count(*) as count FROM teachers_requisition 
            WHERE teacher_id = ? AND status = 'Pending'
        `, [teacher.id]);

        const [pendingRequisitions] = await db.query(`
            SELECT * FROM teachers_requisition 
            WHERE teacher_id = ? AND status = 'Pending'
            ORDER BY submitted_date DESC LIMIT 5
        `, [teacher.id]);

        // 6. Get Pending Grievances
        const [grievanceStats] = await db.query(`
            SELECT count(*) as count FROM teacher_grievance 
            WHERE teacher_id = ? AND status = 'Pending'
        `, [teacher.id]);

        const [pendingGrievances] = await db.query(`
            SELECT * FROM teacher_grievance 
            WHERE teacher_id = ? AND status = 'Pending'
            ORDER BY submitted_date DESC LIMIT 5
        `, [teacher.id]);

        res.json({
            success: true,
            teacherName: teacher.name,
            stats: {
                classesToday: schedule.length,
                totalStudents: studentCount[0].total || 0,
                attendanceRate: Math.round(attendanceRate),
                pendingRequisitions: requisitionStats[0].count || 0,
                pendingGrievances: grievanceStats[0].count || 0
            },
            schedule: schedule.map(s => ({
                time: `${s.start_time.substring(0, 5)} - ${s.end_time.substring(0, 5)}`,
                class: `${s.class_number}-${s.section}`,
                subject: s.subject,
                room: s.room_number || 'N/A'
            })),
            pendingRequisitions: pendingRequisitions.map(r => ({
                id: r.id,
                item: r.item,
                description: r.description,
                quantity: r.quantity,
                urgency: r.urgency,
                status: r.status,
                submittedDate: new Date(r.submitted_date).toLocaleDateString()
            })),
            pendingGrievances: pendingGrievances.map(g => ({
                id: g.id,
                subject: g.subject,
                category: g.category,
                description: g.description,
                priority: g.priority,
                status: g.status,
                submittedDate: new Date(g.submitted_date).toLocaleDateString()
            }))
        });

    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/teacher/timetable
// @desc    Get teacher's personal timetable
// @access  Private (Teacher)
router.get('/timetable', async (req, res) => {
    try {
        // 1. Get teacher ID and Name
        const [teachers] = await db.query(
            `SELECT t.id, t.employee_id, u.name 
             FROM teachers t 
             JOIN users u ON t.user_id = u.id 
             WHERE t.user_id = ?`,
            [req.user.id]
        );

        if (teachers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        const teacher = teachers[0];

        // 2. Get all time slots
        const [timeSlots] = await db.query(
            'SELECT * FROM time_slots ORDER BY start_time'
        );

        // 3. Get timetable entries for this teacher
        const [timetable] = await db.query(
            `SELECT 
                tt.id,
                tt.class_number,
                tt.section,
                tt.day_of_week,
                tt.time_slot_id,
                tt.room_number,
                ts.slot_name,
                ts.start_time,
                ts.end_time,
                ts.is_break,
                s.name as subject_name,
                s.code as subject_code
            FROM timetable tt
            JOIN time_slots ts ON tt.time_slot_id = ts.id
            JOIN subjects s ON tt.subject_id = s.id
            WHERE tt.teacher_id = ?
            ORDER BY ts.start_time`,
            [teacher.id]
        );

        res.json({
            success: true,
            timetable,
            timeSlots,
            teacher: {
                employeeId: teacher.employee_id,
                name: teacher.name
            }
        });

    } catch (error) {
        console.error('Get timetable error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;