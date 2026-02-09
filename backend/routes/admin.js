const express = require('express');
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const bcrypt = require('bcrypt');
const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(roleMiddleware('admin'));

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin)
router.get('/dashboard', async (req, res) => {
    try {
        const [totalStudents] = await db.query('SELECT COUNT(*) as count FROM students');
        const [totalTeachers] = await db.query('SELECT COUNT(*) as count FROM teachers');
        const [totalStaff] = await db.query(
            'SELECT COUNT(*) as count FROM users WHERE role IN ("accountant", "admin", "admission")'
        );
        const [pendingRequisitions] = await db.query(
            'SELECT COUNT(*) as count FROM requisitions WHERE status = "pending"'
        );
        const [activeGrievances] = await db.query(
            'SELECT COUNT(*) as count FROM grievances WHERE status IN ("pending", "in_progress")'
        );

        res.json({
            success: true,
            stats: {
                totalStudents: totalStudents[0].count,
                totalTeachers: totalTeachers[0].count,
                totalStaff: totalStaff[0].count,
                pendingRequisitions: pendingRequisitions[0].count,
                activeGrievances: activeGrievances[0].count
            }
        });
    } catch (error) {
        console.error('Get dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin)
router.get('/users', async (req, res) => {
    try {
        const { role, status } = req.query;

        let query = 'SELECT id, email, role, name, phone, status, created_at FROM users WHERE 1=1';
        const params = [];

        if (role) {
            query += ' AND role = ?';
            params.push(role);
        }

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        query += ' ORDER BY created_at DESC';

        const [users] = await db.query(query, params);

        res.json({
            success: true,
            users
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/admin/users
// @desc    Create a new user (Admin, Accountant)
// @access  Private (Admin)
router.post('/users', async (req, res) => {
    try {
        const { name, email, phone, role } = req.body;

        if (!name || !role) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name and role'
            });
        }

        // Check if email already exists (if provided)
        if (email) {
            const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
            if (existing.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already exists'
                });
            }
        }

        // Default password is phone number or 'password123'
        const password = phone || 'password123';

        const [result] = await db.query(
            'INSERT INTO users (name, email, phone, role, password, status) VALUES (?, ?, ?, ?, ?, "active")',
            [name, email || null, phone || null, role.toLowerCase(), password]
        );

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            userId: result.insertId
        });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error: ' + error.message
        });
    }
});

// @route   PUT /api/admin/users/:id
// @desc    Update user details or status
// @access  Private (Admin)
router.put('/users/:id', async (req, res) => {
    try {
        const { name, email, phone, role, status } = req.body;
        const userId = req.params.id;

        // Collect fields to update
        const updates = [];
        const params = [];

        if (name) { updates.push('name = ?'); params.push(name); }
        if (email !== undefined) { updates.push('email = ?'); params.push(email || null); }
        if (phone !== undefined) { updates.push('phone = ?'); params.push(phone || null); }
        if (role) { updates.push('role = ?'); params.push(role.toLowerCase()); }
        if (status) { updates.push('status = ?'); params.push(status.toLowerCase()); }

        if (updates.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No fields provided for update'
            });
        }

        params.push(userId);
        await db.query(
            `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
            params
        );

        res.json({
            success: true,
            message: 'User updated successfully'
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admin/requisitions
// @desc    Get all requisitions (from both teachers and students)
// @access  Private (Admin)
router.get('/requisitions', async (req, res) => {
    try {
        const { status, source } = req.query;

        // Query for teacher requisitions
        let teacherQuery = `
            SELECT 
                CONCAT('T', r.id) AS id,
                'Teacher' AS source,
                r.teacher_name AS requesterName,
                r.item AS item,
                r.quantity,
                r.description,
                r.urgency,
                r.category,
                r.status,
                DATE_FORMAT(r.submitted_date, '%d/%m/%Y') AS submittedDate,
                DATE_FORMAT(r.approved_date, '%d/%m/%Y') AS approvedDate,
                DATE_FORMAT(r.rejected_date, '%d/%m/%Y') AS rejectedDate,
                r.rejection_reason AS rejectionReason,
                r.id AS originalId,
                r.created_at,
                DATE_FORMAT(r.created_at, '%h:%i %p') AS submittedTime
            FROM teachers_requisition r
            WHERE 1=1
        `;

        // Query for student requisitions
        let studentQuery = `
            SELECT 
                CONCAT('S', r.id) AS id,
                'Student' AS source,
                CONCAT(r.student_name, ' (Class ', r.class, ')') AS requesterName,
                r.title AS item,
                r.quantity,
                r.description,
                r.urgency,
                r.category,
                r.status,
                DATE_FORMAT(r.submitted_date, '%d/%m/%Y') AS submittedDate,
                NULL AS approvedDate,
                NULL AS rejectedDate,
                r.remarks AS rejectionReason,
                r.id AS originalId,
                r.created_at,
                DATE_FORMAT(r.created_at, '%h:%i %p') AS submittedTime
            FROM student_requisition r
            WHERE 1=1
        `;

        const teacherParams = [];
        const studentParams = [];

        if (status && status !== 'All') {
            teacherQuery += ' AND r.status = ?';
            studentQuery += ' AND r.status = ?';
            teacherParams.push(status);
            studentParams.push(status);
        }

        // Filter by source if specified
        if (source === 'Teacher') {
            teacherQuery += ' ORDER BY r.created_at DESC';
            const [requisitions] = await db.query(teacherQuery, teacherParams);
            return res.json({ success: true, requisitions });
        } else if (source === 'Student') {
            studentQuery += ' ORDER BY r.created_at DESC';
            const [requisitions] = await db.query(studentQuery, studentParams);
            return res.json({ success: true, requisitions });
        }

        // Combine both queries with UNION ALL
        const combinedQuery = `
            (${teacherQuery}) 
            UNION ALL 
            (${studentQuery})
            ORDER BY created_at DESC
        `;

        const [requisitions] = await db.query(combinedQuery, [...teacherParams, ...studentParams]);

        res.json({
            success: true,
            requisitions
        });
    } catch (error) {
        console.error('Get requisitions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/admin/requisitions/:id
// @desc    Approve or reject requisition (handles both teacher and student)
// @access  Private (Admin)
router.put('/requisitions/:id', async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;
        const compositeId = req.params.id;

        if (!status || !['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        if (status === 'Rejected' && !rejectionReason) {
            return res.status(400).json({
                success: false,
                message: 'Rejection reason is required'
            });
        }

        // Parse the composite ID to determine source and original ID
        const source = compositeId.charAt(0); // 'T' for teacher, 'S' for student
        const originalId = compositeId.substring(1);

        if (source === 'T') {
            // Update teacher requisition
            const dateField = status === 'Approved' ? 'approved_date' : 'rejected_date';
            await db.query(
                `UPDATE teachers_requisition 
                 SET status = ?, ${dateField} = CURDATE(), rejection_reason = ?
                 WHERE id = ?`,
                [status, rejectionReason || null, originalId]
            );
        } else if (source === 'S') {
            // Update student requisition
            await db.query(
                `UPDATE student_requisition 
                 SET status = ?, remarks = ?
                 WHERE id = ?`,
                [status, rejectionReason || null, originalId]
            );
        } else {
            return res.status(400).json({
                success: false,
                message: 'Invalid requisition ID format'
            });
        }

        res.json({
            success: true,
            message: `Requisition ${status} successfully`
        });
    } catch (error) {
        console.error('Update requisition error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admin/grievances
// @desc    Get all grievances (from both students and teachers)
// @access  Private (Admin)
router.get('/grievances', async (req, res) => {
    try {
        const { status, source } = req.query;

        // Query for student grievances - use COLLATE to ensure consistent collation
        let studentQuery = `
            SELECT 
                CONCAT('S', g.id) AS id,
                'Student' COLLATE utf8mb4_general_ci AS source,
                u.name COLLATE utf8mb4_general_ci AS submitterName,
                CONCAT(s.class, '-', s.section) COLLATE utf8mb4_general_ci AS class,
                g.subject COLLATE utf8mb4_general_ci AS subject,
                g.category COLLATE utf8mb4_general_ci AS category,
                g.description COLLATE utf8mb4_general_ci AS description,
                g.priority COLLATE utf8mb4_general_ci AS priority,
                g.status COLLATE utf8mb4_general_ci AS status,
                DATE_FORMAT(g.submitted_date, '%d/%m/%Y') AS submittedDate,
                COALESCE(g.assigned_to, '') COLLATE utf8mb4_general_ci AS assignedTo,
                COALESCE(g.resolution, '') COLLATE utf8mb4_general_ci AS resolution,
                DATE_FORMAT(g.resolved_date, '%d/%m/%Y') AS resolvedDate,
                g.id AS originalId,
                g.created_at,
                DATE_FORMAT(g.created_at, '%h:%i %p') AS submittedTime
            FROM student_grievances g
            JOIN students s ON g.student_id = s.id
            JOIN users u ON s.user_id = u.id
            WHERE 1=1
        `;

        // Query for teacher grievances - use COLLATE to ensure consistent collation
        let teacherQuery = `
            SELECT 
                CONCAT('T', g.id) AS id,
                'Teacher' COLLATE utf8mb4_general_ci AS source,
                g.teacher_name COLLATE utf8mb4_general_ci AS submitterName,
                COALESCE(g.department, '') COLLATE utf8mb4_general_ci AS class,
                g.subject COLLATE utf8mb4_general_ci AS subject,
                g.category COLLATE utf8mb4_general_ci AS category,
                g.description COLLATE utf8mb4_general_ci AS description,
                g.priority COLLATE utf8mb4_general_ci AS priority,
                g.status COLLATE utf8mb4_general_ci AS status,
                DATE_FORMAT(g.submitted_date, '%d/%m/%Y') AS submittedDate,
                COALESCE(g.assigned_to, '') COLLATE utf8mb4_general_ci AS assignedTo,
                COALESCE(g.resolution, '') COLLATE utf8mb4_general_ci AS resolution,
                DATE_FORMAT(g.resolved_date, '%d/%m/%Y') AS resolvedDate,
                g.id AS originalId,
                g.created_at,
                DATE_FORMAT(g.created_at, '%h:%i %p') AS submittedTime
            FROM teacher_grievance g
            WHERE 1=1
        `;

        const studentParams = [];
        const teacherParams = [];

        if (status && status !== 'All') {
            studentQuery += ' AND g.status = ?';
            teacherQuery += ' AND g.status = ?';
            studentParams.push(status);
            teacherParams.push(status);
        }

        // Filter by source if specified
        if (source === 'Student') {
            studentQuery += ' ORDER BY g.submitted_date DESC';
            const [grievances] = await db.query(studentQuery, studentParams);
            return res.json({ success: true, grievances });
        } else if (source === 'Teacher') {
            teacherQuery += ' ORDER BY g.submitted_date DESC';
            const [grievances] = await db.query(teacherQuery, teacherParams);
            return res.json({ success: true, grievances });
        }

        // Combine both queries with UNION ALL
        const combinedQuery = `
            (${studentQuery}) 
            UNION ALL 
            (${teacherQuery})
            ORDER BY created_at DESC
        `;

        const [grievances] = await db.query(combinedQuery, [...studentParams, ...teacherParams]);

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

// @route   PUT /api/admin/grievances/:id
// @desc    Update grievance status (handles both student and teacher)
// @access  Private (Admin)
router.put('/grievances/:id', async (req, res) => {
    try {
        const { status, resolution } = req.body;
        const compositeId = req.params.id;

        if (!status || !['Pending', 'In Progress', 'Resolved'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        // Parse the composite ID to determine source and original ID
        const source = compositeId.charAt(0); // 'S' for student, 'T' for teacher
        const originalId = compositeId.substring(1);

        if (source === 'S') {
            // Update student grievance
            if (status === 'Resolved') {
                await db.query(
                    `UPDATE student_grievances SET status = ?, resolution = ?, resolved_date = CURDATE() WHERE id = ?`,
                    [status, resolution || null, originalId]
                );
            } else {
                await db.query(
                    `UPDATE student_grievances SET status = ? WHERE id = ?`,
                    [status, originalId]
                );
            }
        } else if (source === 'T') {
            // Update teacher grievance
            if (status === 'Resolved') {
                await db.query(
                    `UPDATE teacher_grievance SET status = ?, resolution = ?, resolved_date = CURDATE() WHERE id = ?`,
                    [status, resolution || null, originalId]
                );
            } else {
                await db.query(
                    `UPDATE teacher_grievance SET status = ? WHERE id = ?`,
                    [status, originalId]
                );
            }
        } else {
            return res.status(400).json({
                success: false,
                message: 'Invalid grievance ID format'
            });
        }

        res.json({
            success: true,
            message: 'Grievance updated successfully'
        });
    } catch (error) {
        console.error('Update grievance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admin/batches
// @desc    Get all batches
// @access  Private (Admin)
router.get('/batches', async (req, res) => {
    try {
        const [batches] = await db.query(
            `SELECT b.*, u.name as teacher_name
       FROM batches b
       LEFT JOIN teachers t ON b.class_teacher_id = t.id
       LEFT JOIN users u ON t.user_id = u.id
       ORDER BY b.class, b.section`
        );

        res.json({
            success: true,
            batches
        });
    } catch (error) {
        console.error('Get batches error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admin/students
// @desc    Get all students with full details
// @access  Private (Admin)
router.get('/students', async (req, res) => {
    try {
        const { class: studentClass, section } = req.query;
        let query = `
            SELECT 
                s.*, 
                u.name, 
                u.email, 
                u.phone, 
                u.status as user_status
            FROM students s 
            JOIN users u ON s.user_id = u.id 
            WHERE 1=1
        `;
        const params = [];

        if (studentClass) {
            query += ' AND s.class = ?';
            params.push(studentClass);
        }
        if (section) {
            query += ' AND s.section = ?';
            params.push(section);
        }

        query += ' ORDER BY s.id DESC';

        const [students] = await db.query(query, params);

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

// @route   POST /api/admin/students
// @desc    Create new student manually
// @access  Private (Admin)
router.post('/students', async (req, res) => {
    try {
        const {


            name, email, phone, class: studentClass, section, rollNo,
            fatherName, motherName, guardianPhone, address,
            dateOfBirth, gender, bloodGroup, medicalConditions
        } = req.body;

        // 1. Validation
        if (!name || !studentClass || !section || !rollNo) {
            return res.status(400).json({
                success: false,
                message: 'Please provide Name, Class and Section'
            });
        }

        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // 2. Check if email already exists (only if email provided)
            if (email) {
                const [existingUser] = await connection.query(
                    'SELECT id FROM users WHERE email = ?',
                    [email]
                );

                if (existingUser.length > 0) {
                    await connection.rollback();
                    connection.release();
                    return res.status(400).json({
                        success: false,
                        message: 'Email already registered'
                    });
                }
            }

            // 3. Create User Account (Password: DOB in ddmmyyyy format)
            let password = 'password123';
            if (dateOfBirth) {
                const dob = new Date(dateOfBirth);
                const day = String(dob.getDate()).padStart(2, '0');
                const month = String(dob.getMonth() + 1).padStart(2, '0');
                const year = dob.getFullYear();
                password = `${day}${month}${year}`;
            } else if (phone) {
                password = phone;
            }

            const [userResult] = await connection.query(
                `INSERT INTO users (email, password, role, name, phone, status)
                 VALUES (?, ?, 'student', ?, ?, 'active')`,
                [email || null, password, name, phone]
            );

            const userId = userResult.insertId;

            // 4. Use Provided Roll Number
            const rollNo = req.body.rollNo;

            // Check if roll number already exists in the same class and section
            const [existingRoll] = await connection.query(
                'SELECT id FROM students WHERE roll_no = ? AND class = ? AND section = ?',
                [rollNo, studentClass, section]
            );

            if (existingRoll.length > 0) {
                await connection.rollback();
                connection.release();
                return res.status(400).json({
                    success: false,
                    message: 'Roll Number already exists in this class and section'
                });
            }

            // 5. Insert into Students Table
            await connection.query(
                `INSERT INTO students 
                 (user_id, student_name, email, phone, roll_no, class, section, father_name, mother_name, guardian_phone, address, date_of_birth, gender, blood_group, medical_conditions, admission_date)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE())`,
                [
                    userId,
                    name,
                    email || null,
                    phone || null,
                    rollNo,
                    studentClass,
                    section,
                    fatherName || null,
                    motherName || null,
                    guardianPhone || null,
                    address || null,
                    dateOfBirth || null,
                    gender || null,
                    bloodGroup || null,
                    medicalConditions || null
                ]
            );

            await connection.commit();
            connection.release();

            res.status(201).json({
                success: true,
                message: 'Student created successfully',
                student: {
                    id: userResult.insertId, // returning user id effectively, but maybe front end needs student id? 
                    // Let's return basics
                    name,
                    rollNo
                }
            });

        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }

    } catch (error) {
        console.error('Create student error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   PUT /api/admin/students/:id
// @desc    Update student details
// @access  Private (Admin)
router.put('/students/:id', async (req, res) => {
    try {
        const studentId = req.params.id;
        const {
            name, email, phone, class: studentClass, section,
            fatherName, motherName, guardianPhone, address,
            dateOfBirth, gender, bloodGroup, medicalConditions
        } = req.body;

        // Get connection for transaction
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // Get user_id associated with student
            const [studentcheck] = await connection.query(
                'SELECT user_id FROM students WHERE id = ?',
                [studentId]
            );

            if (studentcheck.length === 0) {
                await connection.rollback();
                connection.release();
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }

            const userId = studentcheck[0].user_id;

            // Check for roll number uniqueness if it's being updated
            // Roll numbers should be unique within the same class and section
            if (req.body.rollNo) {
                const [existingRoll] = await connection.query(
                    'SELECT id FROM students WHERE roll_no = ? AND class = ? AND section = ? AND id != ?',
                    [req.body.rollNo, studentClass, section, studentId]
                );

                if (existingRoll.length > 0) {
                    await connection.rollback();
                    connection.release();
                    return res.status(400).json({
                        success: false,
                        message: 'Roll Number already exists in this class and section'
                    });
                }
            }

            // Update users table (name, email, phone, and password if DOB changes)
            if (userId) {
                let passwordUpdateSql = 'UPDATE users SET name = ?, email = ?, phone = ?';
                const queryParams = [name, email || null, phone || null];

                // If Date of Birth is updated, update password to DDMMYYYY format
                if (dateOfBirth) {
                    const dob = new Date(dateOfBirth);
                    const day = String(dob.getDate()).padStart(2, '0');
                    const month = String(dob.getMonth() + 1).padStart(2, '0');
                    const year = dob.getFullYear();
                    const newPassword = `${day}${month}${year}`;

                    passwordUpdateSql += ', password = ?';
                    queryParams.push(newPassword);
                }

                passwordUpdateSql += ' WHERE id = ?';
                queryParams.push(userId);

                await connection.query(passwordUpdateSql, queryParams);
            }

            // Update students table (including student_name, email, phone, roll_no)
            await connection.query(
                `UPDATE students 
                 SET student_name = ?, email = ?, phone = ?, roll_no = ?, class = ?, section = ?, father_name = ?, mother_name = ?, 
                     guardian_phone = ?, address = ?, date_of_birth = ?, gender = ?, blood_group = ?, medical_conditions = ?
                 WHERE id = ?`,
                [name, email || null, phone || null, req.body.rollNo, studentClass, section, fatherName, motherName, guardianPhone, address, dateOfBirth, gender, bloodGroup, medicalConditions, studentId]
            );

            await connection.commit();
            connection.release();

            res.json({
                success: true,
                message: 'Student updated successfully'
            });
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    } catch (error) {
        console.error('Update student error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

router.delete('/students/:id', async (req, res) => {
    try {
        const studentId = req.params.id;

        // Get user_id first
        const [student] = await db.query('SELECT user_id FROM students WHERE id = ?', [studentId]);

        if (student.length === 0) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        const userId = student[0].user_id;

        // Deleting the user from 'users' table will automatically delete the 
        // linked 'students' record because of ON DELETE CASCADE
        await db.query('DELETE FROM users WHERE id = ?', [userId]);

        res.json({ success: true, message: 'Student deleted successfully' });
    } catch (error) {
        console.error('Delete student error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

router.post('/teachers', async (req, res) => {
    try {
        const {
            name, email, phone, subject,
            qualification, experience, joiningDate,
            dateOfBirth, gender, emergencyContact
        } = req.body;

        // 1. Validation
        if (!name || !phone || !subject || !joiningDate) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields (Name, Phone, Subject, Joining Date)'
            });
        }

        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // 2. Check if email already exists (only if provided)
            if (email) {
                const [existingUser] = await connection.query(
                    'SELECT id FROM users WHERE email = ?',
                    [email]
                );

                if (existingUser.length > 0) {
                    await connection.rollback();
                    connection.release();
                    return res.status(400).json({
                        success: false,
                        message: 'Email already registered'
                    });
                }
            }

            // 3. Create User Account (Default Password: phone number)
            // const hashedPassword = await bcrypt.hash(phone, 10);
            const hashedPassword = phone; // Store plain text as requested

            const [userResult] = await connection.query(
                `INSERT INTO users (email, password, role, name, phone, status)
                 VALUES (?, ?, 'teacher', ?, ?, 'active')`,
                [email || null, hashedPassword, name, phone]
            );

            const userId = userResult.insertId;

            // 4. Generate Employee ID (Format: TCH + Year + UserID, e.g., TCH2026005)
            const year = new Date().getFullYear();
            const employeeId = `TCH${year}${userId.toString().padStart(3, '0')}`;


            // 5. Insert into Teachers Table
            await connection.query(
                `INSERT INTO teachers 
                 (user_id, employee_id, name, email, phone, subject, qualification, experience, joining_date, address, date_of_birth, gender, emergency_contact)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    userId,
                    employeeId,
                    name,
                    email,
                    phone,
                    subject,
                    qualification,
                    experience,
                    joiningDate,
                    req.body.address,
                    dateOfBirth || null,
                    gender || null,
                    emergencyContact || null
                ]
            );

            await connection.commit();
            connection.release();

            res.status(201).json({
                success: true,
                message: 'Teacher registered successfully',
                employeeId: employeeId
            });

        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }

    } catch (error) {
        console.error('Register teacher error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});


// @route   GET /api/admin/teachers
// @desc    Get all teachers with user details
// @access  Private (Admin)
router.get('/teachers', async (req, res) => {
    try {
        const query = `
            SELECT t.*, u.name, u.email, u.phone, u.status 
            FROM teachers t 
            JOIN users u ON t.user_id = u.id 
            ORDER BY t.employee_id ASC
        `;
        const [teachers] = await db.query(query);

        res.json({
            success: true,
            teachers
        });
    } catch (error) {
        console.error('Get teachers error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   PUT /api/admin/teachers/:id
// @desc    Update teacher details
// @access  Private (Admin)
router.put('/teachers/:id', async (req, res) => {
    try {
        const {
            name, email, phone, subject,
            qualification, experience, joiningDate, address, status,
            dateOfBirth, gender, emergencyContact
        } = req.body;

        const teacherId = req.params.id;
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // 1. Get user_id for this teacher
            const [teacherRows] = await connection.query(
                'SELECT user_id FROM teachers WHERE id = ?',
                [teacherId]
            );

            if (teacherRows.length === 0) {
                await connection.rollback();
                connection.release();
                return res.status(404).json({ success: false, message: 'Teacher not found' });
            }

            const userId = teacherRows[0].user_id;

            // 2. Get current phone number to check if it changed
            const [currentUserData] = await connection.query(
                'SELECT phone FROM users WHERE id = ?',
                [userId]
            );

            const currentPhone = currentUserData[0]?.phone;
            const phoneChanged = currentPhone !== phone;

            // 3. Update Users Table (Login Info + Password if phone changed)
            // Since phone number is used as password, update password when phone changes
            if (phoneChanged) {
                await connection.query(
                    'UPDATE users SET name = ?, email = ?, phone = ?, status = ?, password = ? WHERE id = ?',
                    [name, email, phone, status, phone, userId]
                );
            } else {
                await connection.query(
                    'UPDATE users SET name = ?, email = ?, phone = ?, status = ? WHERE id = ?',
                    [name, email, phone, status, userId]
                );
            }

            // 4. Update Teachers Table (Profile Info)
            await connection.query(
                `UPDATE teachers 
                 SET name = ?, phone = ?, subject = ?, qualification = ?, experience = ?, joining_date = ?, address = ?, email = ?,
                 date_of_birth = ?, gender = ?, emergency_contact = ?
                 WHERE id = ?`,
                [
                    name,
                    phone,
                    subject,
                    qualification,
                    experience,
                    joiningDate,
                    address,
                    email,
                    dateOfBirth || null,
                    gender || null,
                    emergencyContact || null,
                    teacherId
                ]
            );

            await connection.commit();
            connection.release();

            res.json({ success: true, message: 'Teacher updated successfully' });

        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    } catch (error) {
        console.error('Update teacher error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   DELETE /api/admin/teachers/:id
// @desc    Delete teacher (and linked user account)
// @access  Private (Admin)
router.delete('/teachers/:id', async (req, res) => {
    try {
        const teacherId = req.params.id;

        // Get user_id first
        const [teacher] = await db.query('SELECT user_id FROM teachers WHERE id = ?', [teacherId]);

        if (teacher.length === 0) {
            return res.status(404).json({ success: false, message: 'Teacher not found' });
        }

        const userId = teacher[0].user_id;

        // Deleting the user from 'users' table will automatically delete the 
        // linked 'teachers' record because of ON DELETE CASCADE in your database.
        await db.query('DELETE FROM users WHERE id = ?', [userId]);

        res.json({ success: true, message: 'Teacher deleted successfully' });
    } catch (error) {
        console.error('Delete teacher error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});


router.get('/classes', async (req, res) => {
    try {
        const [classes] = await db.query(
            'SELECT * FROM classes ORDER BY class_number ASC'
        );

        res.json({
            success: true,
            classes
        });
    } catch (error) {
        console.error('Get classes error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   POST /api/academic/classes
// @desc    Create new class
// @access  Private (Admin)
router.post('/classes', async (req, res) => {
    try {
        const { name, classNumber, description } = req.body;

        if (!name || !classNumber) {
            return res.status(400).json({
                success: false,
                message: 'Please provide class name and number'
            });
        }

        // Check if class number already exists
        const [existing] = await db.query(
            'SELECT id FROM classes WHERE class_number = ?',
            [classNumber]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Class number already exists'
            });
        }

        const [result] = await db.query(
            'INSERT INTO classes (name, class_number, description) VALUES (?, ?, ?)',
            [name, classNumber, description || null]
        );

        res.status(201).json({
            success: true,
            message: 'Class created successfully',
            classId: result.insertId
        });
    } catch (error) {
        console.error('Create class error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   PUT /api/academic/classes/:id
// @desc    Update class
// @access  Private (Admin)
router.put('/classes/:id', async (req, res) => {
    try {
        const { name, classNumber, description } = req.body;

        if (!name || !classNumber) {
            return res.status(400).json({
                success: false,
                message: 'Please provide class name and number'
            });
        }

        // Check if class exists
        const [classes] = await db.query(
            'SELECT id FROM classes WHERE id = ?',
            [req.params.id]
        );

        if (classes.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Class not found'
            });
        }

        // Check if new class number conflicts with another class
        const [existing] = await db.query(
            'SELECT id FROM classes WHERE class_number = ? AND id != ?',
            [classNumber, req.params.id]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Class number already exists'
            });
        }

        await db.query(
            'UPDATE classes SET name = ?, class_number = ?, description = ? WHERE id = ?',
            [name, classNumber, description || null, req.params.id]
        );

        res.json({
            success: true,
            message: 'Class updated successfully'
        });
    } catch (error) {
        console.error('Update class error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   DELETE /api/academic/classes/:id
// @desc    Delete class
// @access  Private (Admin)
router.delete('/classes/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM classes WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Class not found'
            });
        }

        res.json({
            success: true,
            message: 'Class deleted successfully'
        });
    } catch (error) {
        console.error('Delete class error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// ============================================
// SECTIONS ROUTES
// ============================================

// @route   GET /api/academic/sections
// @desc    Get all sections
// @access  Private (Admin)
router.get('/sections', async (req, res) => {
    try {
        const [sections] = await db.query(
            'SELECT * FROM sections ORDER BY code ASC'
        );

        res.json({
            success: true,
            sections
        });
    } catch (error) {
        console.error('Get sections error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   POST /api/academic/sections
// @desc    Create new section
// @access  Private (Admin)
router.post('/sections', async (req, res) => {
    try {
        const { name, code, description } = req.body;

        if (!name || !code) {
            return res.status(400).json({
                success: false,
                message: 'Please provide section name and code'
            });
        }

        // Check if code already exists
        const [existing] = await db.query(
            'SELECT id FROM sections WHERE code = ?',
            [code]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Section code already exists'
            });
        }

        const [result] = await db.query(
            'INSERT INTO sections (name, code, description) VALUES (?, ?, ?)',
            [name, code.toUpperCase(), description || null]
        );

        res.status(201).json({
            success: true,
            message: 'Section created successfully',
            sectionId: result.insertId
        });
    } catch (error) {
        console.error('Create section error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   PUT /api/academic/sections/:id
// @desc    Update section
// @access  Private (Admin)
router.put('/sections/:id', async (req, res) => {
    try {
        const { name, code, description } = req.body;

        if (!name || !code) {
            return res.status(400).json({
                success: false,
                message: 'Please provide section name and code'
            });
        }

        // Check if section exists
        const [sections] = await db.query(
            'SELECT id FROM sections WHERE id = ?',
            [req.params.id]
        );

        if (sections.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Section not found'
            });
        }

        // Check if new code conflicts with another section
        const [existing] = await db.query(
            'SELECT id FROM sections WHERE code = ? AND id != ?',
            [code, req.params.id]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Section code already exists'
            });
        }

        await db.query(
            'UPDATE sections SET name = ?, code = ?, description = ? WHERE id = ?',
            [name, code.toUpperCase(), description || null, req.params.id]
        );

        res.json({
            success: true,
            message: 'Section updated successfully'
        });
    } catch (error) {
        console.error('Update section error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   DELETE /api/academic/sections/:id
// @desc    Delete section
// @access  Private (Admin)
router.delete('/sections/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM sections WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Section not found'
            });
        }

        res.json({
            success: true,
            message: 'Section deleted successfully'
        });
    } catch (error) {
        console.error('Delete section error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// ============================================
// SUBJECTS ROUTES
// ============================================

// @route   GET /api/academic/subjects
// @desc    Get all subjects
// @access  Private (Admin)
router.get('/subjects', async (req, res) => {
    try {
        const [subjects] = await db.query(
            'SELECT * FROM subjects ORDER BY name ASC'
        );

        res.json({
            success: true,
            subjects
        });
    } catch (error) {
        console.error('Get subjects error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   POST /api/academic/subjects
// @desc    Create new subject
// @access  Private (Admin)
router.post('/subjects', async (req, res) => {
    try {
        const { name, code, description } = req.body;

        if (!name || !code) {
            return res.status(400).json({
                success: false,
                message: 'Please provide subject name and code'
            });
        }

        // Check if code already exists
        const [existing] = await db.query(
            'SELECT id FROM subjects WHERE code = ?',
            [code]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Subject code already exists'
            });
        }

        const [result] = await db.query(
            'INSERT INTO subjects (name, code, description) VALUES (?, ?, ?)',
            [name, code.toUpperCase(), description || null]
        );

        res.status(201).json({
            success: true,
            message: 'Subject created successfully',
            subjectId: result.insertId
        });
    } catch (error) {
        console.error('Create subject error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   PUT /api/academic/subjects/:id
// @desc    Update subject
// @access  Private (Admin)
router.put('/subjects/:id', async (req, res) => {
    try {
        const { name, code, description } = req.body;

        if (!name || !code) {
            return res.status(400).json({
                success: false,
                message: 'Please provide subject name and code'
            });
        }

        // Check if subject exists
        const [subjects] = await db.query(
            'SELECT id FROM subjects WHERE id = ?',
            [req.params.id]
        );

        if (subjects.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Subject not found'
            });
        }

        // Check if new code conflicts with another subject
        const [existing] = await db.query(
            'SELECT id FROM subjects WHERE code = ? AND id != ?',
            [code, req.params.id]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Subject code already exists'
            });
        }

        await db.query(
            'UPDATE subjects SET name = ?, code = ?, description = ? WHERE id = ?',
            [name, code.toUpperCase(), description || null, req.params.id]
        );

        res.json({
            success: true,
            message: 'Subject updated successfully'
        });
    } catch (error) {
        console.error('Update subject error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   DELETE /api/academic/subjects/:id
// @desc    Delete subject
// @access  Private (Admin)
router.delete('/subjects/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM subjects WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Subject not found'
            });
        }

        res.json({
            success: true,
            message: 'Subject deleted successfully'
        });
    } catch (error) {
        console.error('Delete subject error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/timetable/time-slots
// @desc    Get all time slots
// @access  Private (Admin)
router.get('/time-slots', async (req, res) => {
    try {
        const [timeSlots] = await db.query(
            'SELECT * FROM time_slots ORDER BY display_order ASC'
        );

        res.json({
            success: true,
            timeSlots
        });
    } catch (error) {
        console.error('Get time slots error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// ============================================
// CLASS TIMETABLE ROUTES
// ============================================

// @route   GET /api/timetable/class/:classNumber/:section
// @desc    Get timetable for a specific class and section
// @access  Private (Admin)
router.get('/class/:classNumber/:section', async (req, res) => {
    try {
        const { classNumber, section } = req.params;

        const [timetable] = await db.query(
            `SELECT * FROM timetable_view 
             WHERE class_number = ? AND section = ? 
             ORDER BY 
               FIELD(day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'),
               start_time`,
            [classNumber, section]
        );

        res.json({
            success: true,
            timetable
        });
    } catch (error) {
        console.error('Get class timetable error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   POST /api/timetable/entry
// @desc    Add or update timetable entry
// @access  Private (Admin)
router.post('/entry', async (req, res) => {
    try {
        const {
            classNumber,
            section,
            dayOfWeek,
            timeSlotId,
            subjectId,
            teacherId,
            roomNumber
        } = req.body;

        // Validation
        if (!classNumber || !section || !dayOfWeek || !timeSlotId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Check if entry already exists
        const [existing] = await db.query(
            `SELECT id FROM timetable 
             WHERE class_number = ? AND section = ? AND day_of_week = ? AND time_slot_id = ?`,
            [classNumber, section, dayOfWeek, timeSlotId]
        );

        if (existing.length > 0) {
            // Update existing entry
            await db.query(
                `UPDATE timetable 
                 SET subject_id = ?, teacher_id = ?, room_number = ?
                 WHERE id = ?`,
                [subjectId || null, teacherId || null, roomNumber || null, existing[0].id]
            );

            res.json({
                success: true,
                message: 'Timetable entry updated successfully',
                entryId: existing[0].id
            });
        } else {
            // Create new entry
            const [result] = await db.query(
                `INSERT INTO timetable 
                 (class_number, section, day_of_week, time_slot_id, subject_id, teacher_id, room_number)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [classNumber, section, dayOfWeek, timeSlotId, subjectId || null, teacherId || null, roomNumber || null]
            );

            res.status(201).json({
                success: true,
                message: 'Timetable entry created successfully',
                entryId: result.insertId
            });
        }
    } catch (error) {
        console.error('Add/Update timetable entry error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   DELETE /api/timetable/entry/:id
// @desc    Delete timetable entry
// @access  Private (Admin)
router.delete('/entry/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM timetable WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Timetable entry not found'
            });
        }

        res.json({
            success: true,
            message: 'Timetable entry deleted successfully'
        });
    } catch (error) {
        console.error('Delete timetable entry error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// ============================================
// TEACHER TIMETABLE ROUTES
// ============================================

// @route   GET /api/timetable/available-teachers
// @desc    Get teachers available for a specific time slot
// @access  Private (Admin)
router.get('/available-teachers/:dayOfWeek/:timeSlotId', async (req, res) => {
    try {
        const { dayOfWeek, timeSlotId } = req.params;

        const [teachers] = await db.query(
            `SELECT te.id, te.employee_id, u.name, te.subject
             FROM teachers te
             JOIN users u ON te.user_id = u.id
             WHERE te.status = 'active'
             AND te.id NOT IN (
                 SELECT teacher_id FROM timetable 
                 WHERE day_of_week = ? AND time_slot_id = ? AND teacher_id IS NOT NULL
             )
             ORDER BY u.name`,
            [dayOfWeek, timeSlotId]
        );

        res.json({
            success: true,
            teachers
        });
    } catch (error) {
        console.error('Get available teachers error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// ============================================
// BULK OPERATIONS
// ============================================

// @route   POST /api/timetable/bulk-create
// @desc    Create multiple timetable entries at once
// @access  Private (Admin)
router.post('/bulk-create', async (req, res) => {
    try {
        const { entries } = req.body;

        if (!Array.isArray(entries) || entries.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an array of entries'
            });
        }

        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            for (const entry of entries) {
                const { classNumber, section, dayOfWeek, timeSlotId, subjectId, teacherId, roomNumber } = entry;

                // Check if entry exists
                const [existing] = await connection.query(
                    `SELECT id FROM timetable 
                     WHERE class_number = ? AND section = ? AND day_of_week = ? AND time_slot_id = ?`,
                    [classNumber, section, dayOfWeek, timeSlotId]
                );

                if (existing.length > 0) {
                    // Update
                    await connection.query(
                        `UPDATE timetable 
                         SET subject_id = ?, teacher_id = ?, room_number = ?
                         WHERE id = ?`,
                        [subjectId || null, teacherId || null, roomNumber || null, existing[0].id]
                    );
                } else {
                    // Insert
                    await connection.query(
                        `INSERT INTO timetable 
                         (class_number, section, day_of_week, time_slot_id, subject_id, teacher_id, room_number)
                         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [classNumber, section, dayOfWeek, timeSlotId, subjectId || null, teacherId || null, roomNumber || null]
                    );
                }
            }

            await connection.commit();
            connection.release();

            res.json({
                success: true,
                message: `${entries.length} timetable entries processed successfully`
            });

        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }

    } catch (error) {
        console.error('Bulk create timetable error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   DELETE /api/timetable/class/:classNumber/:section
// @desc    Delete all timetable entries for a class
// @access  Private (Admin)
router.delete('/class/:classNumber/:section', async (req, res) => {
    try {
        const { classNumber, section } = req.params;

        const [result] = await db.query(
            'DELETE FROM timetable WHERE class_number = ? AND section = ?',
            [classNumber, section]
        );

        res.json({
            success: true,
            message: `${result.affectedRows} timetable entries deleted`,
            deletedCount: result.affectedRows
        });
    } catch (error) {
        console.error('Delete class timetable error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});



// @route   POST /api/timetable/teacher/assign
// @desc    Assign/Update a class to teacher's timetable with NAMES stored
// @access  Private (Admin)
router.post('/teacher/assign', async (req, res) => {
    try {
        const { teacherId, dayOfWeek, timeSlotId, classNumber, section, subjectId, roomNumber } = req.body;

        // Validate required fields
        if (!teacherId || !dayOfWeek || !timeSlotId || !classNumber || !section || !subjectId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // 1. Fetch Names for Storage
            // Get Subject Name
            const [subjRows] = await connection.query('SELECT name FROM subjects WHERE id = ?', [subjectId]);
            const subjectName = subjRows.length > 0 ? subjRows[0].name : '';

            // Get Teacher Name
            const [teacherRows] = await connection.query(
                'SELECT u.name FROM teachers t JOIN users u ON t.user_id = u.id WHERE t.id = ?',
                [teacherId]
            );
            const teacherName = teacherRows.length > 0 ? teacherRows[0].name : '';

            // Get Time Slot Name (e.g., "08:00:00 - 08:45:00")
            const [slotRows] = await connection.query('SELECT start_time, end_time FROM time_slots WHERE id = ?', [timeSlotId]);
            const timeSlotName = slotRows.length > 0 ? `${slotRows[0].start_time} - ${slotRows[0].end_time}` : '';

            // 2. Check for existing Teacher Slot
            const [existingTeacherSlot] = await connection.query(
                `SELECT id FROM timetable 
                 WHERE teacher_id = ? AND day_of_week = ? AND time_slot_id = ?`,
                [teacherId, dayOfWeek, timeSlotId]
            );

            if (existingTeacherSlot.length > 0) {
                // Update existing entry
                await connection.query(
                    `UPDATE timetable 
                     SET class_number = ?, section = ?, subject_id = ?, room_number = ?,
                         subject_name = ?, teacher_name = ?, time_slot_name = ?
                     WHERE id = ?`,
                    [
                        classNumber, section, subjectId, roomNumber || null,
                        subjectName, teacherName, timeSlotName,
                        existingTeacherSlot[0].id
                    ]
                );

                await connection.commit();
                connection.release();

                return res.json({
                    success: true,
                    message: 'Teacher timetable updated successfully'
                });
            }

            // 3. Check for existing Class Slot (Conflict check)
            const [existingClassSlot] = await connection.query(
                `SELECT t.id, u.name as current_teacher_name 
                 FROM timetable t
                 LEFT JOIN teachers tch ON t.teacher_id = tch.id
                 LEFT JOIN users u ON tch.user_id = u.id
                 WHERE t.class_number = ? AND t.section = ? AND t.day_of_week = ? AND t.time_slot_id = ?`,
                [classNumber, section, dayOfWeek, timeSlotId]
            );

            if (existingClassSlot.length > 0) {
                // Conflict found!
                const currentTeacher = existingClassSlot[0].current_teacher_name || 'Another Teacher';

                await connection.rollback();
                connection.release();

                return res.status(400).json({
                    success: false,
                    message: `Conflict: Class ${classNumber}-${section} is already assigned to ${currentTeacher} on ${dayOfWeek} at this time.`
                });
            }

            // 4. Create New Entry
            const [result] = await connection.query(
                `INSERT INTO timetable 
                 (teacher_id, class_number, section, day_of_week, time_slot_id, subject_id, room_number,
                  subject_name, teacher_name, time_slot_name)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    teacherId, classNumber, section, dayOfWeek, timeSlotId, subjectId, roomNumber || null,
                    subjectName, teacherName, timeSlotName
                ]
            );

            await connection.commit();
            connection.release();

            res.status(201).json({
                success: true,
                message: 'Class assigned successfully',
                entryId: result.insertId
            });

        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }

    } catch (error) {
        console.error('Assign teacher class error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   DELETE /api/timetable/teacher/entry/:id
// @desc    Delete a teacher's timetable entry
// @access  Private (Admin)
router.delete('/teacher/entry/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM timetable WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Timetable entry not found'
            });
        }

        res.json({
            success: true,
            message: 'Teacher timetable entry deleted successfully'
        });
    } catch (error) {
        console.error('Delete teacher timetable entry error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/timetable/teacher/:teacherId
// @desc    Get timetable for a specific teacher
// @access  Private (Admin/Teacher)
router.get('/teacher/:teacherId', async (req, res) => {
    try {
        const { teacherId } = req.params;

        // Query to get teacher's timetable with all details
        const [timetable] = await db.query(
            `SELECT 
                t.id,
                t.class_number,
                t.section,
                t.day_of_week,
                t.time_slot_id,
                t.room_number,
                ts.slot_name,
                ts.start_time,
                ts.end_time,
                ts.is_break,
                s.id as subject_id,
                s.name as subject_name,
                s.code as subject_code,
                t.created_at,
                t.updated_at
             FROM timetable t
             JOIN time_slots ts ON t.time_slot_id = ts.id
             LEFT JOIN subjects s ON t.subject_id = s.id
             WHERE t.teacher_id = ?
             ORDER BY 
               FIELD(t.day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'),
               ts.start_time`,
            [teacherId]
        );

        res.json({
            success: true,
            timetable
        });
    } catch (error) {
        console.error('Get teacher timetable error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/timetable/teacher/:teacherId/conflicts
// @desc    Check for scheduling conflicts for a teacher
// @access  Private (Admin)
router.get('/teacher/:teacherId/conflicts', async (req, res) => {
    try {
        const { teacherId } = req.params;

        // Find slots where teacher has multiple classes
        const [conflicts] = await db.query(
            `SELECT 
                day_of_week,
                time_slot_id,
                COUNT(*) as conflict_count,
                GROUP_CONCAT(CONCAT(class_number, '-', section) SEPARATOR ', ') as classes
             FROM timetable
             WHERE teacher_id = ?
             GROUP BY day_of_week, time_slot_id
             HAVING COUNT(*) > 1`,
            [teacherId]
        );

        res.json({
            success: true,
            conflicts: conflicts,
            hasConflicts: conflicts.length > 0
        });
    } catch (error) {
        console.error('Check teacher conflicts error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/timetable/teacher/:teacherId/workload
// @desc    Get teacher's workload statistics
// @access  Private (Admin)
router.get('/teacher/:teacherId/workload', async (req, res) => {
    try {
        const { teacherId } = req.params;

        // Get total periods per day
        const [dailyWorkload] = await db.query(
            `SELECT 
                day_of_week,
                COUNT(*) as periods_count,
                GROUP_CONCAT(DISTINCT CONCAT(class_number, '-', section) ORDER BY class_number, section) as classes
             FROM timetable
             WHERE teacher_id = ?
             GROUP BY day_of_week
             ORDER BY FIELD(day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')`,
            [teacherId]
        );

        // Get total workload
        const [totalWorkload] = await db.query(
            `SELECT 
                COUNT(*) as total_periods,
                COUNT(DISTINCT CONCAT(class_number, '-', section)) as unique_classes,
                COUNT(DISTINCT subject_id) as unique_subjects
             FROM timetable
             WHERE teacher_id = ?`,
            [teacherId]
        );

        res.json({
            success: true,
            dailyWorkload,
            totalWorkload: totalWorkload[0]
        });
    } catch (error) {
        console.error('Get teacher workload error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   POST /api/timetable/teacher/:teacherId/bulk-assign
// @desc    Bulk assign multiple classes to a teacher
// @access  Private (Admin)
router.post('/teacher/:teacherId/bulk-assign', async (req, res) => {
    try {
        const { teacherId } = req.params;
        const { assignments } = req.body;

        if (!Array.isArray(assignments) || assignments.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an array of assignments'
            });
        }

        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            let created = 0;
            let updated = 0;

            for (const assignment of assignments) {
                const { dayOfWeek, timeSlotId, classNumber, section, subjectId, roomNumber } = assignment;

                // Check if entry exists
                const [existing] = await connection.query(
                    `SELECT id FROM timetable 
                     WHERE teacher_id = ? AND day_of_week = ? AND time_slot_id = ?`,
                    [teacherId, dayOfWeek, timeSlotId]
                );

                if (existing.length > 0) {
                    // Update
                    await connection.query(
                        `UPDATE timetable 
                         SET class_number = ?, section = ?, subject_id = ?, room_number = ?
                         WHERE id = ?`,
                        [classNumber, section, subjectId, roomNumber || null, existing[0].id]
                    );
                    updated++;
                } else {
                    // Insert
                    await connection.query(
                        `INSERT INTO timetable 
                         (teacher_id, class_number, section, day_of_week, time_slot_id, subject_id, room_number)
                         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [teacherId, classNumber, section, dayOfWeek, timeSlotId, subjectId, roomNumber || null]
                    );
                    created++;
                }
            }

            await connection.commit();
            connection.release();

            res.json({
                success: true,
                message: `Bulk assignment completed: ${created} created, ${updated} updated`,
                created,
                updated
            });

        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }

    } catch (error) {
        console.error('Bulk assign teacher classes error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   DELETE /api/timetable/teacher/:teacherId/clear
// @desc    Clear all timetable entries for a teacher
// @access  Private (Admin)
router.delete('/teacher/:teacherId/clear', async (req, res) => {
    try {
        const { teacherId } = req.params;

        const [result] = await db.query(
            'DELETE FROM timetable WHERE teacher_id = ?',
            [teacherId]
        );

        res.json({
            success: true,
            message: `${result.affectedRows} timetable entries cleared for teacher`,
            deletedCount: result.affectedRows
        });
    } catch (error) {
        console.error('Clear teacher timetable error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// ============================================
// FEE MANAGEMENT ROUTES
// ============================================

// Helper to ensure fee_admission table exists
const ensureFeeAdmissionTable = async () => {
    try {
        // Check if old table 'admission_fees' exists and drop it to migrate to new name
        const [oldTable] = await db.query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = 'admission_fees'
        `);

        if (oldTable.length > 0) {
            console.log('Dropping old admission_fees table to migrate to fee_admission...');
            await db.query('DROP TABLE admission_fees');
        }

        await db.query(`
            CREATE TABLE IF NOT EXISTS fee_admission (
                id int(11) NOT NULL AUTO_INCREMENT,
                amount decimal(10,2) NOT NULL DEFAULT 0.00,
                created_at timestamp NOT NULL DEFAULT current_timestamp(),
                updated_at timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                PRIMARY KEY (id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);

        // Ensure at least one row exists
        const [rows] = await db.query('SELECT count(*) as count FROM fee_admission');
        if (rows[0].count === 0) {
            await db.query('INSERT INTO fee_admission (id, amount) VALUES (1, 0.00)');
        }
    } catch (error) {
        console.error('Error creating/migrating fee_admission table:', error);
    }
};

// @route   GET /api/admin/fees/admission
// @desc    Get global admission fee
// @access  Private (Admin)
router.get('/fees/admission', async (req, res) => {
    try {
        await ensureFeeAdmissionTable();
        const [fees] = await db.query('SELECT * FROM fee_admission LIMIT 1');

        res.json({
            success: true,
            amount: fees.length > 0 ? fees[0].amount : 0
        });
    } catch (error) {
        console.error('Get admission fee error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/admin/fees/admission
// @desc    Update global admission fee
// @access  Private (Admin)
router.post('/fees/admission', async (req, res) => {
    try {
        const { amount } = req.body;
        await ensureFeeAdmissionTable();

        await db.query(`
            INSERT INTO fee_admission (id, amount)
            VALUES (1, ?)
            ON DUPLICATE KEY UPDATE amount = VALUES(amount)
        `, [amount || 0]);

        res.json({
            success: true,
            message: 'Admission fee updated successfully',
            amount: amount || 0
        });
    } catch (error) {
        console.error('Update admission fee error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/fees/classes
// @desc    Get all classes from database
// @access  Private (Admin)
router.get('/fees/classes', async (req, res) => {
    try {
        const [classes] = await db.query(
            'SELECT id, name, class_number, description FROM classes ORDER BY class_number ASC'
        );

        res.json({
            success: true,
            data: classes
        });
    } catch (error) {
        console.error('Get classes error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/admin/fees/structure
// @desc    Get fee structure for all classes
// @access  Private (Admin)
router.get('/fees/structure', async (req, res) => {
    try {
        // Left Join ensures we get ALL classes, even if they don't have fees set yet
        const query = `
            SELECT 
                c.id as class_id, 
                c.name as class_name, 
                c.class_number,
                f.id as fee_id,
                COALESCE(f.tuition_fee, 0) as tuition_fee,
                COALESCE(f.library_fee, 0) as library_fee,
                COALESCE(f.sports_fee, 0) as sports_fee,
                COALESCE(f.lab_fee, 0) as lab_fee,
                COALESCE(f.exam_fee, 0) as exam_fee,
                COALESCE(f.transport_fee, 0) as transport_fee,
                COALESCE(f.hostel_fee, 0) as hostel_fee,
                COALESCE(f.misc_fee, 0) as misc_fee,
                COALESCE(f.total_fee, 0) as total_fee,
                CASE WHEN f.id IS NOT NULL THEN 1 ELSE 0 END as has_config
            FROM classes c
            LEFT JOIN fee_structures f ON c.id = f.class_id
            ORDER BY c.class_number ASC
        `;

        const [results] = await db.query(query);

        res.json({
            success: true,
            data: results
        });
    } catch (error) {
        console.error('Get fee structure error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/admin/fees/structure/:classId
// @desc    Get fee structure for a specific class
// @access  Private (Admin)
router.get('/fees/structure/:classId', async (req, res) => {
    try {
        const { classId } = req.params;

        const query = `
            SELECT 
                c.id as class_id, 
                c.name as class_name, 
                c.class_number,
                f.id as fee_id,
                COALESCE(f.tuition_fee, 0) as tuition_fee,
                COALESCE(f.library_fee, 0) as library_fee,
                COALESCE(f.sports_fee, 0) as sports_fee,
                COALESCE(f.lab_fee, 0) as lab_fee,
                COALESCE(f.exam_fee, 0) as exam_fee,
                COALESCE(f.transport_fee, 0) as transport_fee,
                COALESCE(f.hostel_fee, 0) as hostel_fee,
                COALESCE(f.misc_fee, 0) as misc_fee,
                COALESCE(f.total_fee, 0) as total_fee,
                CASE WHEN f.id IS NOT NULL THEN 1 ELSE 0 END as has_config
            FROM classes c
            LEFT JOIN fee_structures f ON c.id = f.class_id
            WHERE c.id = ?
        `;

        const [results] = await db.query(query, [classId]);

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Class not found'
            });
        }

        res.json({
            success: true,
            data: results[0]
        });
    } catch (error) {
        console.error('Get fee structure by class error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   POST /api/admin/fees/structure
// @desc    Update or Insert fee structure for a class
// @access  Private (Admin)
router.post('/fees/structure', async (req, res) => {
    try {
        const {
            classId,
            tuitionFee,
            libraryFee,
            sportsFee,
            labFee,
            examFee,
            transportFee,
            hostelFee,
            miscFee
        } = req.body;

        // Validate classId
        if (!classId) {
            return res.status(400).json({
                success: false,
                message: 'Class ID is required'
            });
        }

        // Calculate total on server side for safety
        const total =
            Number(tuitionFee || 0) +
            Number(libraryFee || 0) +
            Number(sportsFee || 0) +
            Number(labFee || 0) +
            Number(examFee || 0) +
            Number(transportFee || 0) +
            Number(hostelFee || 0) +
            Number(miscFee || 0);

        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // Upsert Fee Structure
            const query = `
                INSERT INTO fee_structures 
                (class_id, tuition_fee, library_fee, sports_fee, lab_fee, exam_fee, transport_fee, hostel_fee, misc_fee, total_fee)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                tuition_fee = VALUES(tuition_fee),
                library_fee = VALUES(library_fee),
                sports_fee = VALUES(sports_fee),
                lab_fee = VALUES(lab_fee),
                exam_fee = VALUES(exam_fee),
                transport_fee = VALUES(transport_fee),
                hostel_fee = VALUES(hostel_fee),
                misc_fee = VALUES(misc_fee),
                total_fee = VALUES(total_fee)
            `;

            await connection.query(query, [
                classId,
                tuitionFee || 0,
                libraryFee || 0,
                sportsFee || 0,
                labFee || 0,
                examFee || 0,
                transportFee || 0,
                hostelFee || 0,
                miscFee || 0,
                total
            ]);

            await connection.commit();
            connection.release();

            res.json({
                success: true,
                message: 'Fee structure updated successfully',
                data: {
                    classId,
                    totalFee: total
                }
            });

        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }

    } catch (error) {
        console.error('Save fee structure error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   DELETE /api/admin/fees/structure/:classId
// @desc    Delete fee structure for a class
// @access  Private (Admin)
router.delete('/fees/structure/:classId', async (req, res) => {
    try {
        const { classId } = req.params;

        const [result] = await db.query(
            'DELETE FROM fee_structures WHERE class_id = ?',
            [classId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Fee structure not found for this class'
            });
        }

        res.json({
            success: true,
            message: 'Fee structure deleted successfully'
        });
    } catch (error) {
        console.error('Delete fee structure error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});



module.exports = router;