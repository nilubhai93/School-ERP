const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

const LOGO_PATH = path.join(__dirname, '../../src/assets/school_logo.jpeg');

const generateApplicationPDF = (application, res) => {
    const doc = new PDFDocument({ margin: 30, size: 'A4' }); // Reduced margin

    doc.pipe(res);

    // ================= HELPER FUNCTIONS =================

    // Draw a section header with background
    const drawSectionHeader = (text, y) => {
        doc.rect(30, y, 535, 20) // Wider rect due to smaller margin, reduced height
            .fill('#f0f0f0')
            .stroke('#cccccc');

        doc.fillColor('#333333')
            .font('Helvetica-Bold')
            .fontSize(11) // Smaller font
            .text(text, 40, y + 5);

        return y + 30; // Return next Y position (reduced from 35)
    };

    // Draw a field (Label: Value)
    const drawField = (label, value, x, y, width = 200) => {
        doc.fillColor('#666666')
            .font('Helvetica')
            .fontSize(9) // Smaller font
            .text(label, x, y);

        doc.fillColor('#000000')
            .font('Helvetica-Bold')
            .fontSize(9) // Smaller font
            .text(value || 'N/A', x, y + 12, { width: width, ellipsis: true });
    };

    // Check for page break (Made less aggressive)
    const checkPageBreak = (currentY, neededSpace = 40) => {
        if (currentY + neededSpace > 800) { // Increased threshold slightly
            doc.addPage();
            return 30; // New page starts at Y=30
        }
        return currentY;
    };

    // ================= LAYOUT START =================

    // 1. HEADER
    // School Logo & Name
    if (fs.existsSync(LOGO_PATH)) {
        doc.image(LOGO_PATH, 30, 30, { width: 40 });
        doc.fillColor('#000000')
            .font('Helvetica-Bold')
            .fontSize(20) // Smaller font
            .text('Ballygunge Park Day School', 80, 40);
    } else {
        doc.fillColor('#000000')
            .font('Helvetica-Bold')
            .fontSize(20)
            .text('Ballygunge Park Day School', { align: 'center' });
    }

    doc.moveDown(0.2);

    // School Address
    doc.fillColor('#666666')
        .font('Helvetica')
        .fontSize(8) // Smaller font
        .text('P-1, suhrawardy avenue Kolkata-700017', { align: 'center' });
    doc.text('Landmark - opposite gymkhanna tennis club, near Arsalan resturant, 7point', { align: 'center' });


    doc.moveDown(0.5);

    // Form Title Box
    doc.rect(150, doc.y, 295, 20) // Reduced height
        .stroke();
    doc.fillColor('#000000')
        .font('Helvetica-Bold')
        .fontSize(12) // Smaller font
        .text('ADMISSION APPLICATION FORM', 150, doc.y + 5, { align: 'center', width: 295 });

    let currentY = doc.y + 30;

    // Application Info Bar
    doc.rect(30, currentY, 535, 35).stroke(); // Reduced height slightly, wider
    drawField('Application No:', application.application_no, 40, currentY + 8);
    drawField('Application Date:', new Date(application.applied_date).toLocaleDateString(), 280, currentY + 8);

    currentY += 45; // Reduced from 50

    // 2. STUDENT INFORMATION
    currentY = drawSectionHeader('STUDENT INFORMATION', currentY);

    // Row 1: 2 Columns
    drawField('Full Name:', application.student_name, 40, currentY, 250);
    drawField('Date of Birth:', new Date(application.date_of_birth).toLocaleDateString(), 300, currentY, 200);
    currentY += 30;

    // Row 2: 3 Columns
    drawField('Class Applying For:', application.class, 40, currentY, 150);
    drawField('Blood Group:', application.blood_group, 215, currentY, 150);
    drawField('Gender:', application.gender, 390, currentY, 150);
    currentY += 35; // Increased slightly for breathing room

    // 3. PARENT DETAILS
    currentY = drawSectionHeader('PARENT / GUARDIAN INFORMATION', currentY);

    drawField("Father's Name:", application.father_name, 40, currentY, 250);
    drawField("Mother's Name:", application.mother_name, 300, currentY, 250);
    currentY += 30;

    drawField("Parent Contact:", application.parent_phone, 40, currentY, 200);
    currentY += 35;

    // 4. CONTACT DETAILS
    currentY = drawSectionHeader('CONTACT DETAILS', currentY);

    drawField('Email Address:', application.email, 40, currentY, 250);
    drawField('Student Phone:', application.phone, 300, currentY, 200);
    currentY += 30;

    doc.fillColor('#666666').font('Helvetica').fontSize(9).text('Residential Address:', 40, currentY);
    doc.fillColor('#000000').font('Helvetica-Bold').text(application.address, 40, currentY + 12, { width: 515 });
    currentY += 35; // Reduced from 50

    // 5. ACADEMIC HISTORY (If exists)
    if (application.previous_school || application.previous_class) {
        currentY = checkPageBreak(currentY);
        currentY = drawSectionHeader('PREVIOUS ACADEMIC DETAILS', currentY);

        drawField('Previous School:', application.previous_school, 40, currentY, 515);
        currentY += 30;
        drawField('Previous Class:', application.previous_class, 40, currentY, 200);
        currentY += 30;
    }

    // 6. MEDICAL INFO
    if (application.medical_conditions) {
        currentY = checkPageBreak(currentY);
        currentY = drawSectionHeader('MEDICAL INFORMATION', currentY);

        doc.fillColor('#666666').text('Medical Conditions / Allergies:', 40, currentY);
        doc.fillColor('#000000').font('Helvetica-Bold').text(application.medical_conditions, 40, currentY + 12, { width: 515 });
        currentY += 35;
    }

    // 7. DECLARATION & SIGNATURES
    currentY = checkPageBreak(currentY, 120);
    doc.moveDown(1); // Reduced from 2

    doc.rect(30, currentY, 535, 100).stroke(); // Box for signatures, reduced height

    doc.fillColor('#000000').font('Helvetica-Bold').fontSize(10)
        .text('DECLARATION', 40, currentY + 10);

    doc.font('Helvetica').fontSize(8)
        .text('I hereby declare that the information provided above is true and correct to the best of my knowledge.', 40, currentY + 25);

    // Signature lines
    const sigY = currentY + 70;
    doc.moveTo(50, sigY).lineTo(200, sigY).stroke();
    doc.text("Parent's Signature", 50, sigY + 5, { align: 'center', width: 150 });

    doc.moveTo(350, sigY).lineTo(500, sigY).stroke();
    doc.text("Student's Signature", 350, sigY + 5, { align: 'center', width: 150 });

    // Footer
    const bottomY = doc.page.height - 30;
    doc.fontSize(8).fillColor('gray').text(`Generated on ${new Date().toLocaleString()} | School ERP System`, 30, bottomY, { align: 'center' });

    doc.end();
};

const generatePaymentReceiptPDF = (application, paymentData, res) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    doc.pipe(res);

    // ================= HELPER FUNCTIONS =================
    const drawSectionHeader = (text, y) => {
        doc.rect(50, y, 495, 25)
            .fill('#e8f5e9')
            .stroke('#4caf50');

        doc.fillColor('#2e7d32')
            .font('Helvetica-Bold')
            .fontSize(12)
            .text(text, 60, y + 7);

        return y + 35;
    };

    const drawField = (label, value, x, y, width = 200) => {
        doc.fillColor('#666666')
            .font('Helvetica')
            .fontSize(10)
            .text(label, x, y);

        doc.fillColor('#000000')
            .font('Helvetica-Bold')
            .fontSize(10)
            .text(value || 'N/A', x, y + 15, { width: width, ellipsis: true });
    };

    // ================= LAYOUT START =================

    // 1. HEADER
    // School Logo & Name
    if (fs.existsSync(LOGO_PATH)) {
        doc.image(LOGO_PATH, 50, 45, { width: 50 });
        doc.fillColor('#2e7d32')
            .font('Helvetica-Bold')
            .fontSize(24)
            .text('Ballygunge Park Day School', 110, 57);
    } else {
        doc.fillColor('#2e7d32')
            .font('Helvetica-Bold')
            .fontSize(24)
            .text('Ballygunge Park Day School', { align: 'center' });
    }

    doc.moveDown(0.2);

    // School Address
    doc.fillColor('#666666')
        .font('Helvetica')
        .fontSize(10)
        .text('P-1, suhrawardy avenue Kolkata-700017', { align: 'center' });
    doc.text('Landmark - opposite gymkhanna tennis club, near Arsalan resturant, 7point', { align: 'center' });


    doc.moveDown(0.5);

    // Horizontal Row
    doc.moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .strokeColor('#cccccc')
        .lineWidth(1)
        .stroke();

    doc.moveDown(1);

    doc.fillColor('#2e7d32')
        .font('Helvetica-Bold')
        .fontSize(16)
        .text('PAYMENT RECEIPT', 150, doc.y, { align: 'center', width: 295 });

    doc.moveDown(2);

    let currentY = doc.y + 20;

    // Receipt Info Bar
    doc.rect(50, currentY, 495, 35).fill('#f5f5f5').stroke('#ddd');

    doc.fillColor('#666666').font('Helvetica').fontSize(9).text('Receipt No:', 60, currentY + 5);
    doc.fillColor('#000000').font('Helvetica-Bold').fontSize(11).text(`RCP-${application.application_no}`, 60, currentY + 18);

    doc.fillColor('#666666').font('Helvetica').fontSize(9).text('Date:', 250, currentY + 5);
    doc.fillColor('#000000').font('Helvetica-Bold').fontSize(11).text(new Date().toLocaleDateString(), 250, currentY + 18);

    currentY += 55;

    // 2. STUDENT INFORMATION
    currentY = drawSectionHeader('STUDENT DETAILS', currentY);

    drawField('Student Name:', application.student_name, 60, currentY, 200);
    drawField('Application No:', application.application_no, 300, currentY, 200);
    currentY += 40;

    drawField('Class:', `Class ${application.class}`, 60, currentY, 200);
    drawField('Section:', application.section || 'A', 300, currentY, 200);
    currentY += 40;

    drawField("Father's Name:", application.father_name, 60, currentY, 200);
    drawField('Phone:', application.phone, 300, currentY, 200);
    currentY += 50;

    // 3. PAYMENT DETAILS
    currentY = drawSectionHeader('PAYMENT DETAILS', currentY);

    // Payment Table Header
    doc.rect(50, currentY, 495, 25).fill('#e0e0e0').stroke('#ccc');
    doc.fillColor('#333333').font('Helvetica-Bold').fontSize(10);
    doc.text('Description', 60, currentY + 8);
    doc.text('Total (Rs.)', 240, currentY + 8, { align: 'right', width: 70 });
    doc.text('Paid (Rs.)', 330, currentY + 8, { align: 'right', width: 70 });
    doc.text('Pending (Rs.)', 420, currentY + 8, { align: 'right', width: 70 });
    currentY += 30;

    // Fee Rows from paymentData.fees
    if (paymentData.fees && paymentData.fees.length > 0) {
        paymentData.fees.forEach(fee => {
            doc.rect(50, currentY, 495, 25).stroke('#ddd');
            doc.fillColor('#000000').font('Helvetica').fontSize(10);

            // Description
            doc.text(fee.type, 60, currentY + 8);

            // Total Amount
            doc.font('Helvetica-Bold').text(Number(fee.amount).toLocaleString(), 240, currentY + 8, { align: 'right', width: 70 });

            // Paid Amount
            doc.fillColor('#2e7d32').text(Number(fee.paid).toLocaleString(), 330, currentY + 8, { align: 'right', width: 70 });

            // Pending Amount
            doc.fillColor('#c62828').text(Number(fee.pending).toLocaleString(), 420, currentY + 8, { align: 'right', width: 70 });

            currentY += 25;
        });
    } else {
        // Legacy Fallback (should typically not happen now)
        doc.rect(50, currentY, 495, 25).stroke('#ddd');
        doc.fillColor('#000000').font('Helvetica').fontSize(10);
        doc.text('Admission Fees', 60, currentY + 8);
        doc.font('Helvetica-Bold').text(Number(paymentData.total_amount).toLocaleString(), 240, currentY + 8, { align: 'right', width: 70 });
        doc.text('--', 330, currentY + 8, { align: 'right', width: 70 });
        doc.text('--', 420, currentY + 8, { align: 'right', width: 70 });
        currentY += 25;
    }

    // Total Summary Row
    doc.rect(50, currentY, 495, 25).fill('#f5f5f5').stroke('#ddd');
    doc.fillColor('#333333').font('Helvetica-Bold').fontSize(10);
    doc.text('Total Summary', 60, currentY + 8);
    doc.text(Number(paymentData.total_amount).toLocaleString(), 240, currentY + 8, { align: 'right', width: 70 });
    doc.fillColor('#2e7d32').text(Number(paymentData.paid_amount).toLocaleString(), 330, currentY + 8, { align: 'right', width: 70 });
    doc.fillColor('#c62828').text(Number(paymentData.pending_amount).toLocaleString(), 420, currentY + 8, { align: 'right', width: 70 });

    currentY += 35;

    // Payment Method
    doc.fillColor('#666666').font('Helvetica').fontSize(10).text('Payment Method:', 60, currentY);
    doc.fillColor('#000000').font('Helvetica-Bold').text(paymentData.payment_method === 'online' ? 'Online (UPI/Card/Net Banking)' : 'Offline (Cash/Cheque)', 160, currentY);
    currentY += 20;

    if (paymentData.payment_method === 'online' && paymentData.transaction_id) {
        doc.fillColor('#666666').font('Helvetica').fontSize(10).text('Transaction ID:', 60, currentY);
        doc.fillColor('#000000').font('Helvetica-Bold').text(paymentData.transaction_id, 160, currentY);
        currentY += 20;
    }

    currentY += 30;

    // Status Box
    const statusColor = paymentData.status === 'paid' ? '#4caf50' : '#ff9800';
    const statusText = paymentData.status === 'paid' ? 'FULLY PAID' : 'PAYMENT PENDING';

    doc.rect(180, currentY, 200, 35).fill(statusColor);
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(14)
        .text(statusText, 180, currentY + 10, { align: 'center', width: 200 });

    currentY += 60;

    // Note
    doc.fillColor('#666666').font('Helvetica').fontSize(9)
        .text('Note: This is a computer-generated receipt and does not require a signature.', 50, currentY, { align: 'center', width: 495 });

    // Footer
    const bottomY = doc.page.height - 50;
    doc.fontSize(8).fillColor('gray').text(`Generated on ${new Date().toLocaleString()} | School ERP System`, 50, bottomY, { align: 'center' });

    doc.end();
};


const generateReportPDF = (students, filters, res) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4', layout: 'landscape' });

    doc.pipe(res);

    // ================= HELPER FUNCTIONS =================
    const drawTable = (data, startY) => {
        const headers = ['App No', 'Student Name', 'Class', 'Father Name', 'Phone', 'Status', 'Date'];
        const colWidths = [80, 150, 60, 150, 100, 80, 80];
        let y = startY;

        // Draw Header
        doc.rect(50, y, 740, 25).fill('#f0f0f0').stroke('#ccc');
        doc.fillColor('#333333').font('Helvetica-Bold').fontSize(10);

        let x = 60;
        headers.forEach((header, i) => {
            doc.text(header, x, y + 8);
            x += colWidths[i];
        });

        y += 25;

        // Draw Rows
        doc.font('Helvetica').fontSize(9);
        data.forEach((student, index) => {
            if (y > 500) { // Check page break
                doc.addPage({ layout: 'landscape' });
                y = 50;
                // Redraw header on new page
                doc.rect(50, y, 740, 25).fill('#f0f0f0').stroke('#ccc');
                doc.fillColor('#333333').font('Helvetica-Bold').fontSize(10);
                let hx = 60;
                headers.forEach((header, i) => {
                    doc.text(header, hx, y + 8);
                    hx += colWidths[i];
                });
                y += 25;
                doc.font('Helvetica').fontSize(9);
            }

            // Alternating row background
            if (index % 2 === 0) {
                doc.rect(50, y, 740, 20).fill('#f9f9f9');
            }

            doc.fillColor('#333333');

            let dx = 60;
            const rowData = [
                student.application_no,
                student.student_name,
                student.class,
                student.father_name,
                student.phone,
                student.status.charAt(0).toUpperCase() + student.status.slice(1),
                new Date(student.applied_date).toLocaleDateString()
            ];

            rowData.forEach((text, i) => {
                doc.text(text || '--', dx, y + 5, { width: colWidths[i] - 10, ellipsis: true });
                dx += colWidths[i];
            });

            y += 20;
        });
    };

    // ================= LAYOUT START =================

    // HEADER
    doc.fillColor('#000000').font('Helvetica-Bold').fontSize(20).text('SCHOOL ERP SYSTEM', { align: 'center' });
    doc.fontSize(12).text('Admission Report', { align: 'center' });
    doc.moveDown(0.5);

    // Filters Info
    const filterText = `Filters: Status: ${filters.status || 'All'} | Class: ${filters.class || 'All'} | Date: ${filters.startDate ? new Date(filters.startDate).toLocaleDateString() : 'Start'} to ${filters.endDate ? new Date(filters.endDate).toLocaleDateString() : 'Now'}`;
    doc.fontSize(10).fillColor('#666666').text(filterText, { align: 'center' });

    doc.moveDown(1);

    // Report Table
    if (students.length > 0) {
        drawTable(students, doc.y);
    } else {
        doc.moveDown(2);
        doc.fontSize(12).fillColor('#666666').text('No records found for the selected criteria.', { align: 'center' });
    }

    // Footer
    const bottomY = doc.page.height - 40;
    doc.fontSize(8).fillColor('gray').text(`Generated on ${new Date().toLocaleString()} | School ERP System`, 50, bottomY, { align: 'center' });
    doc.end();
};

module.exports = { generateApplicationPDF, generatePaymentReceiptPDF, generateReportPDF };
