const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Apply middleware (ensure only authorized staff can access)
router.use(authMiddleware);

// @route   GET /api/accounts/dashboard/stats
// @desc    Get dashboard statistics
router.get('/dashboard/stats', async (req, res) => {
    try {
        // Total Revenue (sum of all paid amounts)
        const [revenueResult] = await db.query(
            'SELECT COALESCE(SUM(paid_amount), 0) as total_revenue FROM fee_records'
        );

        // Pending Fees (sum of all pending amounts)
        const [pendingResult] = await db.query(
            'SELECT COALESCE(SUM(pending_amount), 0) as pending_fees FROM fee_records WHERE status != "paid"'
        );

        // Collected This Month
        const [monthlyResult] = await db.query(
            `SELECT COALESCE(SUM(paid_amount), 0) as monthly_collection 
             FROM fee_records 
             WHERE MONTH(payment_date) = MONTH(CURDATE()) 
             AND YEAR(payment_date) = YEAR(CURDATE())`
        );

        // Total Students with Fee Records
        const [studentsResult] = await db.query(
            'SELECT COUNT(DISTINCT student_id) as total_students FROM fee_records'
        );

        // Students with Pending Fees
        const [pendingStudentsResult] = await db.query(
            'SELECT COUNT(*) as pending_students FROM fee_records WHERE status != "paid"'
        );

        res.json({
            success: true,
            stats: {
                totalRevenue: parseFloat(revenueResult[0].total_revenue || 0),
                pendingFees: parseFloat(pendingResult[0].pending_fees || 0),
                collectedThisMonth: parseFloat(monthlyResult[0].monthly_collection || 0),
                totalStudents: parseInt(studentsResult[0].total_students || 0),
                pendingStudents: parseInt(pendingStudentsResult[0].pending_students || 0)
            }
        });

    } catch (error) {
        console.error('Fetch dashboard stats error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/accounts/dashboard/recent-transactions
// @desc    Get recent fee transactions
router.get('/dashboard/recent-transactions', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;

        const [transactions] = await db.query(
            `SELECT 
                fr.id,
                fr.total_amount,
                fr.paid_amount,
                fr.pending_amount,
                fr.status,
                fr.last_payment_date,
                s.roll_no,
                s.class,
                s.section,
                u.name as student_name,
                c.name as class_name,
                sec.name as section_name
            FROM fee_records fr
            JOIN students s ON fr.student_id = s.id
            JOIN users u ON s.user_id = u.id
            LEFT JOIN classes c ON s.class = c.class_number
            LEFT JOIN sections sec ON s.section = sec.code
            ORDER BY fr.updated_at DESC
            LIMIT ?`,
            [limit]
        );

        res.json({ success: true, transactions });

    } catch (error) {
        console.error('Fetch recent transactions error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/accounts/dashboard/monthly-revenue
// @desc    Get monthly revenue data for chart (last 6 months)
router.get('/dashboard/monthly-revenue', async (req, res) => {
    try {
        const [monthlyData] = await db.query(
            `SELECT 
                DATE_FORMAT(payment_date, '%Y-%m') as month,
                DATE_FORMAT(payment_date, '%b %Y') as month_name,
                SUM(paid_amount) as revenue
            FROM fee_records
            WHERE payment_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            GROUP BY DATE_FORMAT(payment_date, '%Y-%m')
            ORDER BY month ASC`
        );

        res.json({ success: true, monthlyData });

    } catch (error) {
        console.error('Fetch monthly revenue error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/accounts/students
// @desc    Get all students with their fee records, class and section details
router.get('/students', async (req, res) => {
    try {
        const { class: classFilter, section: sectionFilter, search, status } = req.query;

        // Join Students -> Users -> Classes -> Sections -> Fee Records (LEFT JOIN for students without fees)
        // Also LEFT JOIN fee_structures to get the fee amount based on class
        let query = `
            SELECT 
                s.id as student_id,
                s.roll_no,
                s.class as class_number,
                s.section as section_code,
                c.id as class_id,
                c.name as class_name,
                sec.name as section_name,
                u.id as user_id,
                u.name as student_name,
                u.email,
                u.phone,
                s.father_name,
                s.mother_name,
                s.guardian_phone,
                s.admission_date,
                s.admission_date,
                fr.id as fee_record_id,
                fr.fee_type,
                fr.total_amount,
                fr.paid_amount,
                fr.pending_amount,
                fr.last_payment_date,
                fr.status as fee_status,
                fr.academic_year,
                fs.total_fee as structure_total_fee
            FROM students s
            LEFT JOIN users u ON s.user_id = u.id
            LEFT JOIN classes c ON s.class = c.class_number
            LEFT JOIN sections sec ON s.section = sec.code
            LEFT JOIN fee_records fr ON s.id = fr.student_id
            LEFT JOIN fee_structures fs ON c.id = fs.class_id
            WHERE 1=1
        `;

        const params = [];

        // Apply Filters
        if (classFilter) {
            query += ' AND s.class = ?';
            params.push(classFilter);
        }
        if (sectionFilter) {
            query += ' AND s.section = ?';
            params.push(sectionFilter);
        }
        if (search) {
            query += ' AND u.name LIKE ?';
            params.push(`%${search}%`);
        }

        query += ' ORDER BY s.class, s.section, s.roll_no ASC';

        const [rows] = await db.query(query, params);

        // Group by student
        const studentMap = new Map();

        rows.forEach(row => {
            if (!studentMap.has(row.student_id)) {
                studentMap.set(row.student_id, {
                    student_id: row.student_id,
                    roll_no: row.roll_no,
                    class_number: row.class_number,
                    section_code: row.section_code,
                    class_name: row.class_name,
                    section_name: row.section_name,
                    user_id: row.user_id,
                    student_name: row.student_name,
                    email: row.email,
                    phone: row.phone,
                    father_name: row.father_name,
                    mother_name: row.mother_name,
                    total_amount: 0,
                    paid_amount: 0,
                    pending_amount: 0,
                    fee_status: 'paid',
                    // We will aggregate fee types here
                    fee_types_map: new Map(),
                    fee_records: [],
                    needs_fee_record: false
                });
            }

            const student = studentMap.get(row.student_id);

            // Fee Record Aggregation Logic
            if (row.fee_record_id) {
                const type = row.fee_type || 'Fee';
                if (!student.fee_types_map.has(type)) {
                    student.fee_types_map.set(type, {
                        id: row.fee_record_id, // Keep ID of the first record (usually the bill)
                        type: type,
                        total: 0,
                        paid: 0,
                        pending: 0,
                        status: 'paid'
                    });
                }

                const feeGroup = student.fee_types_map.get(type);

                // If this is a "Bill" record (has total amount), use its ID
                if (Number(row.total_amount) > 0) {
                    feeGroup.id = row.fee_record_id;
                }

                feeGroup.total += Number(row.total_amount);
                feeGroup.paid += Number(row.paid_amount);

                // Aggregate Student Totals
                student.total_amount += Number(row.total_amount);
                student.paid_amount += Number(row.paid_amount);
            } else if (row.structure_total_fee) {
                student.total_amount = Number(row.structure_total_fee);
                student.pending_amount = Number(row.structure_total_fee);
                student.fee_status = 'pending';
                student.needs_fee_record = true;
            }
        });

        // Finalize Student Objects
        const processedStudents = Array.from(studentMap.values()).map(s => {
            // Flatten fee_types_map to fee_records array
            if (s.fee_types_map && s.fee_types_map.size > 0) {
                s.fee_records = Array.from(s.fee_types_map.values()).map(f => {
                    f.pending = f.total - f.paid; // Dynamic Pending Calculation
                    if (f.pending > 0) f.status = 'pending';
                    else f.status = 'paid';
                    return f;
                });

                // Recalculate Student Pending from aggregated records
                s.pending_amount = s.total_amount - s.paid_amount;

                if (s.pending_amount > 0) {
                    s.fee_status = 'pending';
                } else {
                    s.fee_status = 'paid';
                }
            } else if (s.needs_fee_record) {
                // Already handled in else block above
            }

            delete s.fee_types_map;
            return s;
        });

        res.json({ success: true, students: processedStudents });

    } catch (error) {
        console.error('Fetch students error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/accounts/classes
// @desc    Get all classes for filter dropdown
router.get('/classes', async (req, res) => {
    try {
        const [classes] = await db.query(
            'SELECT id, name, class_number FROM classes ORDER BY class_number ASC'
        );
        res.json({ success: true, classes });
    } catch (error) {
        console.error('Fetch classes error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/accounts/sections
// @desc    Get all sections for filter dropdown
router.get('/sections', async (req, res) => {
    try {
        const [sections] = await db.query(
            'SELECT id, name, code FROM sections ORDER BY code ASC'
        );
        res.json({ success: true, sections });
    } catch (error) {
        console.error('Fetch sections error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/accounts/fees
// @desc    Create a new fee record for a student
router.post('/fees', async (req, res) => {
    try {
        const {
            student_id,
            total_amount,
            academic_year
        } = req.body;

        // Validate input
        if (!student_id || !total_amount || !academic_year) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Fetch student name and class name
        const [studentData] = await db.query(
            `SELECT u.name as student_name, s.class, c.name as class_name
             FROM students s
             JOIN users u ON s.user_id = u.id
             LEFT JOIN classes c ON s.class = c.class_number
             WHERE s.id = ?`,
            [student_id]
        );

        if (studentData.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const { student_name, class_name } = studentData[0];

        // Insert fee record (Bill) - due_date is now optional/NULL
        const [result] = await db.query(
            `INSERT INTO fee_records 
            (student_id, student_name, class_name, total_amount, paid_amount, pending_amount, status, academic_year, fee_type, received_by) 
            VALUES (?, ?, ?, ?, 0, ?, 'pending', ?, 'Annual Fee', ?)`,
            [student_id, student_name, class_name, total_amount, total_amount, academic_year, req.user.id]
        );

        res.json({
            success: true,
            message: 'Fee record created successfully',
            fee_record_id: result.insertId
        });

    } catch (error) {
        console.error('Create fee error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   PUT /api/accounts/fees/:id/pay
// @desc    Record a payment for a fee record
router.put('/fees/:id/pay', async (req, res) => {
    try {
        const { amount, paymentMethod, transactionId, paymentDate } = req.body;
        const feeRecordId = req.params.id;

        // Get the target fee record to determine Type and Student
        const [feeRecords] = await db.query(
            'SELECT * FROM fee_records WHERE id = ?',
            [feeRecordId]
        );

        if (feeRecords.length === 0) {
            return res.status(404).json({ success: false, message: 'Fee record not found' });
        }

        const targetRecord = feeRecords[0];

        // Start transaction
        await db.query('START TRANSACTION');

        // INSERT NEW ROW for the payment (Do not update the bill directly, use ledger style)
        // Set total_amount=0, pending_amount=0 (as it's just a credit entry)
        // Status 'paid'
        await db.query(
            `INSERT INTO fee_records 
             (student_id, student_name, class_name, fee_type, total_amount, paid_amount, pending_amount, 
              payment_method, transaction_id, payment_date, 
              status, academic_year, received_by)
             VALUES (?, ?, ?, ?, 0, ?, 0, ?, ?, ?, 'paid', ?, ?)`,
            [
                targetRecord.student_id,
                targetRecord.student_name,
                targetRecord.class_name,
                targetRecord.fee_type,
                amount,
                paymentMethod === 'online' ? 'online' : 'offline',
                transactionId || null,
                paymentDate || new Date(),
                targetRecord.academic_year,
                req.user.id
            ]
        );

        // Note: We don't update the status of the Original Bill Record 'pending'/'paid'
        // effectively, because our Get logic aggregates everything dynamically.
        // It stays 'pending', but the Sum(Paid) increases, so computed Pending decreases.

        await db.query('COMMIT');

        res.json({
            success: true,
            message: 'Payment recorded successfully'
        });

    } catch (error) {
        await db.query('ROLLBACK');
        console.error('Payment update error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   PUT /api/accounts/fees/transaction/:id
// @desc    Update an existing payment transaction
router.put('/fees/transaction/:id', async (req, res) => {
    try {
        const transactionId = req.params.id;
        const { amount, paymentMethod, transactionId: refId, paymentDate } = req.body;

        // Validate
        if (!amount || amount <= 0) {
            return res.status(400).json({ success: false, message: 'Invalid amount' });
        }

        const [payment] = await db.query('SELECT * FROM fee_records WHERE id = ?', [transactionId]);
        if (payment.length === 0) {
            return res.status(404).json({ success: false, message: 'Transaction not found' });
        }

        await db.query(`
            UPDATE fee_records 
            SET paid_amount = ?, payment_method = ?, transaction_id = ?, payment_date = ?
            WHERE id = ?
        `, [amount, paymentMethod, refId, paymentDate, transactionId]);

        res.json({ success: true, message: 'Transaction updated successfully' });

    } catch (error) {
        console.error('Update transaction error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/accounts/fees/:studentId/history
// @desc    Get payment history for a student
router.get('/fees/:studentId/history', async (req, res) => {
    try {
        const [payments] = await db.query(
            `SELECT 
                fr.id,
                fr.student_id,
                fr.paid_amount as amount,
                fr.payment_date,
                fr.payment_method,
                fr.transaction_id,
                u.name as received_by_name,
                fr.fee_type as remarks
            FROM fee_records fr
            LEFT JOIN users u ON fr.received_by = u.id
            WHERE fr.student_id = ? AND fr.paid_amount > 0
            ORDER BY fr.payment_date DESC, fr.id DESC`,
            [req.params.studentId]
        );

        res.json({ success: true, payments });
    } catch (error) {
        console.error('Fetch payment history error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;