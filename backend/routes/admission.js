const express = require('express');
const db = require('../config/database');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { generateApplicationPDF, generatePaymentReceiptPDF, generateReportPDF } = require('../utils/pdfGenerator');

const router = express.Router();

// ============================================
// PUBLIC ROUTES - No authentication required
// ============================================

// @route   POST /api/admission/applications
// @desc    Create new application (PUBLIC)
// @access  Public
router.post('/applications', async (req, res) => {
    try {
        const {
            studentName, dateOfBirth, gender, class: studentClass, fatherName, motherName,
            phone, parentPhone, email, address, previousSchool, previousClass, bloodGroup, medicalConditions
        } = req.body;

        if (!studentName || !dateOfBirth || !gender || !studentClass || !fatherName || !motherName || !phone || !address) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Generate application number
        const [lastApp] = await db.query(
            'SELECT application_no FROM student_applications ORDER BY id DESC LIMIT 1'
        );

        let applicationNo;
        if (lastApp.length > 0) {
            const lastNo = parseInt(lastApp[0].application_no.replace('APP', ''));
            applicationNo = `APP${String(lastNo + 1).padStart(7, '0')}`;
        } else {
            applicationNo = 'APP2026001';
        }

        const [result] = await db.query(
            `INSERT INTO student_applications 
       (application_no, student_name, date_of_birth, gender, class, father_name, mother_name, 
        phone, parent_phone, email, address, previous_school, previous_class, blood_group, 
        medical_conditions, applied_date, processed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), NULL)`,
            [applicationNo, studentName, dateOfBirth, gender, studentClass, fatherName, motherName,
                phone, parentPhone || null, email, address, previousSchool, previousClass, bloodGroup, medicalConditions]
        );

        res.status(201).json({
            success: true,
            message: 'Application created successfully',
            applicationId: result.insertId,
            applicationNo
        });
    } catch (error) {
        console.error('Create application error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/admission/applications
// @desc    Get all applications (PUBLIC)
// @access  Public
router.get('/applications', async (req, res) => {
    try {
        const { status } = req.query;

        let query = 'SELECT * FROM student_applications WHERE 1=1';
        const params = [];

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        query += ' ORDER BY created_at DESC';

        const [applications] = await db.query(query, params);

        res.json({
            success: true,
            applications
        });
    } catch (error) {
        console.error('Get applications error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admission/applications/:id
// @desc    Get application details (PUBLIC)
// @access  Public
router.get('/applications/:id', async (req, res) => {
    try {
        const [applications] = await db.query(
            'SELECT * FROM student_applications WHERE id = ?',
            [req.params.id]
        );

        if (applications.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        res.json({
            success: true,
            application: applications[0]
        });
    } catch (error) {
        console.error('Get application error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admission/applications/:id/pdf
// @desc    Download application PDF (PUBLIC)
// @access  Public
router.get('/applications/:id/pdf', async (req, res) => {
    try {
        const [applications] = await db.query(
            'SELECT * FROM student_applications WHERE id = ?',
            [req.params.id]
        );

        if (applications.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        const application = applications[0];

        // set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Application_${application.application_no}.pdf`);

        // generate and pipe pdf
        generateApplicationPDF(application, res);

    } catch (error) {
        console.error('Generate PDF error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/admission/applications/:id/payment-receipt
// @desc    Download payment receipt PDF for admitted student
// @access  Public
router.get('/applications/:id/payment-receipt', async (req, res) => {
    try {
        // Get application details
        const [applications] = await db.query(
            'SELECT * FROM student_applications WHERE id = ?',
            [req.params.id]
        );

        if (applications.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        const application = applications[0];

        if (application.status.toLowerCase() !== 'admitted') {
            return res.status(400).json({
                success: false,
                message: 'Payment receipt is only available for admitted students'
            });
        }

        // Get fee records - ONLY admission-time fees (Admission Fee + Annual Fee created during admission)
        // Strategy 1: Using application_id (most reliable, for newly admitted students)
        let [studentFees] = await db.query(
            `SELECT fr.* 
             FROM fee_records fr
             JOIN students s ON fr.student_id = s.id
             WHERE s.application_id = ?
             AND fr.fee_type IN ('Admission Fee', 'Annual Fee')
             ORDER BY fr.created_at ASC`,
            [req.params.id]
        );

        // Strategy 2: Fallback to email match (for older records)
        if (studentFees.length === 0 && application.email) {
            [studentFees] = await db.query(
                `SELECT fr.* 
                 FROM fee_records fr
                 JOIN students s ON fr.student_id = s.id
                 JOIN users u ON s.user_id = u.id
                 WHERE u.email = ?
                 AND fr.fee_type IN ('Admission Fee', 'Annual Fee')
                 ORDER BY fr.created_at ASC`,
                [application.email]
            );
        }

        // Strategy 3: Fallback to phone + name + class match (most flexible)
        if (studentFees.length === 0) {
            [studentFees] = await db.query(
                `SELECT fr.* 
                 FROM fee_records fr
                 JOIN students s ON fr.student_id = s.id
                 WHERE s.phone = ? AND s.student_name = ? AND s.class = ?
                 AND fr.fee_type IN ('Admission Fee', 'Annual Fee')
                 ORDER BY fr.created_at ASC`,
                [application.phone, application.student_name, application.class]
            );
        }

        // Filter to only keep the FIRST record of each fee type (admission-time payments)
        const admissionTimeFees = [];
        const seenTypes = new Set();
        for (const fee of studentFees) {
            if (!seenTypes.has(fee.fee_type)) {
                admissionTimeFees.push(fee);
                seenTypes.add(fee.fee_type);
            }
        }
        studentFees = admissionTimeFees;


        // Prepare payment data
        let paymentData = {
            total_amount: 0,
            paid_amount: 0,
            pending_amount: 0,
            payment_method: 'offline',
            status: 'pending',
            academic_year: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
            fees: [],
            transaction_id: ''
        };

        if (studentFees.length > 0) {
            // Populate fees array for PDF breakdown
            paymentData.fees = studentFees.map(fee => ({
                type: fee.fee_type,
                amount: Number(fee.total_amount),
                paid: Number(fee.paid_amount),
                pending: Number(fee.pending_amount)
            }));

            // Calculate totals
            paymentData.total_amount = studentFees.reduce((sum, fee) => sum + Number(fee.total_amount), 0);
            paymentData.paid_amount = studentFees.reduce((sum, fee) => sum + Number(fee.paid_amount), 0);
            paymentData.pending_amount = studentFees.reduce((sum, fee) => sum + Number(fee.pending_amount), 0);

            // Determine status
            paymentData.status = paymentData.pending_amount <= 0 ? 'paid' : 'pending';

            // Extract common details from the first record (or Admission Fee specifically)
            const primaryRecord = studentFees.find(f => f.fee_type === 'Admission Fee') || studentFees[0];
            paymentData.payment_method = primaryRecord.payment_method;
            paymentData.transaction_id = primaryRecord.transaction_id || '';
            paymentData.academic_year = primaryRecord.academic_year;
        }

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Payment_Receipt_${application.application_no}.pdf`);

        // Generate and pipe PDF
        generatePaymentReceiptPDF(application, paymentData, res);

    } catch (error) {
        console.error('Generate payment receipt error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/admission/fee-structure/:classNumber
// @desc    Get fee structure for a specific class (PUBLIC)
// @access  Public
router.get('/fee-structure/:classNumber', async (req, res) => {
    try {
        const { classNumber } = req.params;

        console.log('Fetching fee structure for class:', classNumber);

        // First get the class_id from classes table
        const [classData] = await db.query(
            'SELECT id FROM classes WHERE class_number = ?',
            [classNumber]
        );

        if (classData.length === 0) {
            console.log('Class not found:', classNumber);
            return res.status(404).json({
                success: false,
                message: 'Class not found'
            });
        }

        const classId = classData[0].id;
        console.log('Class ID found:', classId);

        // Get fee structure for this class
        const [feeStructure] = await db.query(
            'SELECT * FROM fee_structures WHERE class_id = ?',
            [classId]
        );

        // Fetch global admission fee
        const [admissionFees] = await db.query('SELECT amount FROM fee_admission LIMIT 1');
        const admissionFee = admissionFees.length > 0 ? admissionFees[0].amount : 0;

        if (feeStructure.length === 0) {
            console.log('Fee structure not found for class_id:', classId);
            // Return admission fee even if structure missing, but frontend expects feeStructure
            return res.status(404).json({
                success: false,
                message: 'Fee structure not configured for this class'
            });
        }

        console.log('Fee structure found:', feeStructure[0]);
        res.json({
            success: true,
            feeStructure: {
                ...feeStructure[0],
                admission_fee: admissionFee
            }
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

// @route   GET /api/admission/dashboard
// @desc    Get admission dashboard statistics (PUBLIC)
// @access  Public
router.get('/dashboard', async (req, res) => {
    try {
        // Total applications
        const [totalApplications] = await db.query(
            'SELECT COUNT(*) as count FROM student_applications'
        );

        // Pending applications
        const [pendingApplications] = await db.query(
            'SELECT COUNT(*) as count FROM student_applications WHERE status = "pending"'
        );

        // Admitted today
        const [admittedToday] = await db.query(
            'SELECT COUNT(*) as count FROM student_applications WHERE status = "admitted" AND admitted_date = CURDATE()'
        );

        // Rejected this week
        const [rejectedThisWeek] = await db.query(
            'SELECT COUNT(*) as count FROM student_applications WHERE status = "rejected" AND rejected_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)'
        );

        res.json({
            success: true,
            stats: {
                totalApplications: totalApplications[0].count,
                pendingReview: pendingApplications[0].count,
                admittedToday: admittedToday[0].count,
                rejectedThisWeek: rejectedThisWeek[0].count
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

// @route   GET /api/admission/recent-applications
// @desc    Get recent applications (PUBLIC)
// @access  Public
router.get('/recent-applications', async (req, res) => {
    try {
        const [applications] = await db.query(
            'SELECT id, application_no, student_name, class, applied_date, created_at, status FROM student_applications ORDER BY created_at DESC LIMIT 5'
        );

        res.json({
            success: true,
            applications
        });
    } catch (error) {
        console.error('Get recent applications error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// ============================================
// PROTECTED ROUTES - Authentication required
// Middleware applied to each route individually
// ============================================

const fs = require('fs');
const path = require('path');
const logFile = path.join(__dirname, '../debug_admission_log.txt');

function logDebug(message, data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${message} ${data ? JSON.stringify(data) : ''}\n`;
    fs.appendFileSync(logFile, logEntry);
}

// @route   PUT /api/admission/applications/:id/admit
// @desc    Admit an application with payment tracking
router.put('/applications/:id/admit', authMiddleware, roleMiddleware('admission'), async (req, res) => {
    try {
        const {
            section,
            admissionFeeAmount, annualFeeAmount,
            admissionPaid, annualPaid,
            admissionPaymentMethod, admissionPaymentDate, admissionTransactionId,
            annualPaymentMethod, annualPaymentDate, annualTransactionId,
            rollNo
        } = req.body;

        logDebug('Admit Request Received', req.body);


        // 1. Basic Validation
        if (!section) {
            return res.status(400).json({
                success: false,
                message: 'Please provide section'
            });
        }

        if (!admissionFeeAmount && !annualFeeAmount) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least one fee amount (Admission or Annual)'
            });
        }

        // 2. Fetch Application Data
        const [applications] = await db.query(
            'SELECT * FROM student_applications WHERE id = ?',
            [req.params.id]
        );

        if (applications.length === 0) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        const application = applications[0];

        if (application.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'Application is not pending' });
        }

        // 3. Start Transaction
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // Step A: Update Application Status
            await connection.query(
                `UPDATE student_applications 
                 SET status = 'admitted', section = ?, admitted_date = CURDATE(), processed_by = ?
                 WHERE id = ?`,
                [section, req.user.id, req.params.id]
            );

            // removed admitted_students Step B

            // Step B: Create User Account (Required to get user_id)
            // Password = Date of Birth (DDMMYYYY) - Plain text (NOT hashed)
            let passwordStr = '123456';
            if (application.date_of_birth) {
                const dob = new Date(application.date_of_birth);
                passwordStr = dob.getDate().toString().padStart(2, '0') +
                    (dob.getMonth() + 1).toString().padStart(2, '0') +
                    dob.getFullYear();
            }
            // Store password as plain text (no hashing)
            // If email is not provided, store as NULL (database allows multiple NULLs in unique column)
            const userEmail = (application.email && application.email.trim() !== '') ? application.email : null;

            const [userResult] = await connection.query(
                `INSERT INTO users (email, password, role, name, phone, status)
                 VALUES (?, ?, 'student', ?, ?, 'active')`,
                [userEmail, passwordStr, application.student_name, application.phone]
            );

            const userId = userResult.insertId;

            // Step C: Generate Sequential Roll Number (Class & Section wise)
            const currentYear = new Date().getFullYear();

            // Get count of existing students in this class & section
            const [existingStudents] = await connection.query(
                'SELECT COUNT(*) as count FROM students WHERE class = ? AND section = ?',
                [application.class, section]
            );

            const nextSeq = (existingStudents[0].count || 0) + 1;
            //
            const rollNo = `${nextSeq}`;

            // Step D: Insert into STUDENTS table (Now stores student_name and application_id)
            const [studentResult] = await connection.query(
                `INSERT INTO students 
                 (user_id, application_id, student_name, roll_no, class, section, date_of_birth, gender,
                  address, father_name, mother_name, guardian_phone, phone, email,
                  admission_date, blood_group, medical_conditions, previous_school, previous_class)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), ?, ?, ?, ?)`,
                [
                    userId,
                    req.params.id,  // Store application_id for direct link
                    application.student_name,
                    rollNo,
                    application.class,
                    section,
                    application.date_of_birth,
                    application.gender,
                    application.address,
                    application.father_name,
                    application.mother_name,
                    application.parent_phone, // guardian_phone
                    application.phone,        // student phone
                    application.email || null,// student email (nullable)
                    application.blood_group,
                    application.medical_conditions,
                    application.previous_school,
                    application.previous_class
                ]
            );


            const studentId = studentResult.insertId;

            // Step E: Create Fee Records (Admission and Annual separately)
            const academicYear = `${currentYear}-${currentYear + 1}`;
            const dueDateStr = '2026-05-31';

            // Helper to determine payment details
            const getPaymentDetails = (method, date, txId, paidAmt) => {
                const now = new Date();
                const currentDateTime = now.toISOString().slice(0, 19).replace('T', ' ');
                const recordPaymentDate = method === 'online' ? date : (Number(paidAmt) > 0 ? currentDateTime : null);

                let validMethod = 'cash';
                if (method === 'online') validMethod = 'upi';
                else if (method === 'offline') validMethod = 'cash';

                return { recordPaymentDate, validMethod, txId: txId || null };
            };

            // 1. Admission Fee Record
            const totalAdmissionFee = Number(admissionFeeAmount) || 0;
            const paidAdmission = Number(admissionPaid) || 0;
            const pendingAdmission = totalAdmissionFee - paidAdmission;

            if (totalAdmissionFee > 0) {
                const { recordPaymentDate, validMethod, txId } = getPaymentDetails(admissionPaymentMethod, admissionPaymentDate, admissionTransactionId, paidAdmission);

                const [admFeeResult] = await connection.query(
                    `INSERT INTO fee_records 
                     (student_id, student_name, class_name, fee_type, total_amount, paid_amount, pending_amount, 
                      payment_method, transaction_id, payment_date, last_payment_date, status, academic_year, received_by)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        studentId,
                        application.student_name,
                        application.class,
                        'Admission Fee',
                        totalAdmissionFee,
                        paidAdmission,
                        pendingAdmission,
                        admissionPaymentMethod,
                        txId,
                        recordPaymentDate,
                        recordPaymentDate,
                        pendingAdmission <= 0 ? 'paid' : 'pending',
                        academicYear,
                        req.user.id
                    ]
                );

                if (paidAdmission > 0) {
                    logDebug('Updated Admission Fee Record with payment', {
                        fee_record_id: admFeeResult.insertId,
                        student_id: studentId,
                        amount: paidAdmission
                    });
                } else {
                    logDebug('Admission Fee Record created (pending)', { paidAdmission });
                }
            }

            // 2. Annual Fee Record
            const totalAnnualFee = Number(annualFeeAmount) || 0;
            const paidAnnual = Number(annualPaid) || 0;
            const pendingAnnual = totalAnnualFee - paidAnnual;

            if (totalAnnualFee > 0) {
                const { recordPaymentDate, validMethod, txId } = getPaymentDetails(annualPaymentMethod, annualPaymentDate, annualTransactionId, paidAnnual);

                const [annFeeResult] = await connection.query(
                    `INSERT INTO fee_records 
                     (student_id, student_name, class_name, fee_type, total_amount, paid_amount, pending_amount, 
                      payment_method, transaction_id, payment_date, last_payment_date, status, academic_year, received_by)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        studentId,
                        application.student_name,
                        application.class,
                        'Annual Fee',
                        totalAnnualFee,
                        paidAnnual,
                        pendingAnnual,
                        annualPaymentMethod,
                        txId,
                        recordPaymentDate,
                        recordPaymentDate,
                        pendingAnnual <= 0 ? 'paid' : 'pending',
                        academicYear,
                        req.user.id
                    ]
                );

                if (paidAnnual > 0) {
                    logDebug('Updated Annual Fee Record with payment', {
                        fee_record_id: annFeeResult.insertId,
                        student_id: studentId,
                        amount: paidAnnual
                    });
                } else {
                    logDebug('Annual Fee Record created (pending)', { paidAnnual });
                }
            }

            logDebug('Admission process completed successfully');

            await connection.commit();
            connection.release();

            res.json({
                success: true,
                message: 'Student admitted and records created successfully'
            });

        } catch (error) {
            await connection.rollback();
            connection.release();

            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({
                    success: false,
                    message: 'Admission failed: Email already exists in the system.'
                });
            }
            throw error;
        }
    } catch (error) {
        console.error('Admit application error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});
// @route   PUT /api/admission/applications/:id/reject
// @desc    Reject an application with reason
// @access  Private (Admission)
router.put('/applications/:id/reject', authMiddleware, roleMiddleware('admission'), async (req, res) => {
    try {
        const { rejectionReason } = req.body;

        if (!rejectionReason || !rejectionReason.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please provide rejection reason'
            });
        }

        // Check if application exists
        const [applications] = await db.query(
            'SELECT * FROM student_applications WHERE id = ?',
            [req.params.id]
        );

        if (applications.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        if (applications[0].status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Application is not pending'
            });
        }

        // Update application with rejection
        await db.query(
            `UPDATE student_applications 
       SET status = 'rejected', rejected_date = CURDATE(), rejection_reason = ?, processed_by = ?
       WHERE id = ?`,
            [rejectionReason, req.user.id, req.params.id]
        );

        res.json({
            success: true,
            message: 'Application rejected successfully'
        });
    } catch (error) {
        console.error('Reject application error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});



// @route   DELETE /api/admission/applications/:id
// @desc    Delete application
// @access  Private (Admission)
router.delete('/applications/:id', authMiddleware, roleMiddleware('admission'), async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM student_applications WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        res.json({
            success: true,
            message: 'Application deleted successfully'
        });
    } catch (error) {
        console.error('Delete application error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});


// @route   PUT /api/admission/applications/:id
// @desc    Update application details
// @access  Private (Admission)
router.put('/applications/:id', authMiddleware, roleMiddleware('admission'), async (req, res) => {
    try {
        const {
            studentName, dateOfBirth, class: studentClass, fatherName, motherName,
            phone, parentPhone, email, address, previousSchool, previousClass, bloodGroup, medicalConditions
        } = req.body;

        if (!studentName || !dateOfBirth || !studentClass || !fatherName || !motherName || !phone || !address) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Check if application exists
        const [applications] = await db.query(
            'SELECT * FROM student_applications WHERE id = ?',
            [req.params.id]
        );

        if (applications.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        // Update application
        await db.query(
            `UPDATE student_applications 
             SET student_name = ?, date_of_birth = ?, class = ?, father_name = ?, mother_name = ?, 
             phone = ?, parent_phone = ?, email = ?, address = ?, previous_school = ?, previous_class = ?, blood_group = ?, 
             medical_conditions = ?
             WHERE id = ?`,
            [studentName, dateOfBirth, studentClass, fatherName, motherName, phone, parentPhone || null, email, address,
                previousSchool, previousClass, bloodGroup, medicalConditions, req.params.id]
        );

        res.json({
            success: true,
            message: 'Application updated successfully'
        });
    } catch (error) {
        console.error('Update application error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/admission/reports
// @desc    Generate and download admission report PDF
// @access  Private (Admission)
router.get('/reports', authMiddleware, roleMiddleware('admission'), async (req, res) => {
    try {
        const { startDate, endDate, status, class: studentClass } = req.query;

        console.log('Generating report with filters:', req.query);

        let query = 'SELECT * FROM student_applications WHERE 1=1';
        const params = [];

        // Apply filters
        if (status && status !== 'All') {
            query += ' AND status = ?';
            params.push(status.toLowerCase());
        }

        if (studentClass && studentClass !== 'All') {
            query += ' AND class = ?';
            params.push(studentClass);
        }

        if (startDate) {
            query += ' AND applied_date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND applied_date <= ?';
            params.push(endDate);
        }

        query += ' ORDER BY applied_date DESC';

        const [students] = await db.query(query, params);

        console.log(`Found ${students.length} records for report`);

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Admission_Report_${Date.now()}.pdf`);

        // Generate PDF
        generateReportPDF(students, { startDate, endDate, status, class: studentClass }, res);

    } catch (error) {
        console.error('Generate report error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});







module.exports = router;