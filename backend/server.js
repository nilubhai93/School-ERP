require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/database');

const app = express();
const PORT = process.env.PORT || 7005;

// Middleware
app.use(cors({
  // origin: ['http://localhost:3000', 'https://luhs.learninghub.ind.in'],
  origin: ['http://localhost:3000', 'http://localhost:5173', 'https://luhs.learninghub.ind.in'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
// Request logging middleware
app.use((req, res, next) => {
  const indianTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  // Determine Emoji based on route
  let emoji = '🌐'; // Default
  if (req.path.startsWith('/api/auth')) emoji = '🔐';
  else if (req.path.startsWith('/api/student')) emoji = '🎓';
  else if (req.path.startsWith('/api/teacher')) emoji = '👨‍🏫';
  else if (req.path.startsWith('/api/admin')) emoji = '⚙️';
  else if (req.path.startsWith('/api/accounts')) emoji = '💰';
  else if (req.path.startsWith('/api/admission')) emoji = '📋';
  else if (req.path.startsWith('/api/library')) emoji = '📚';
  else if (req.path.startsWith('/api/health')) emoji = '🏥';

  console.log(`${emoji} ${indianTime} - ${req.method} ${req.path}`);
  next();
});


// Import routes
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/student');
const teacherRoutes = require('./routes/teacher');
const accountsRoutes = require('./routes/accounts');
const adminRoutes = require('./routes/admin');
const admissionRoutes = require('./routes/admission');
const libraryRoutes = require('./routes/library');




app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/accounts', accountsRoutes);
app.use('/api/admission', admissionRoutes);
app.use('/api/library', libraryRoutes);

// Root-level health check (for easy access)
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'School ERP Backend API is running!',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Health check route (with /api prefix)
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'School ERP Backend API is running!',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
const server = app.listen(PORT, () => {
  // Simple startup log
  console.log(`Server is running on port ${PORT}...`);

  // Detailed startup information
  console.log('\n' + '='.repeat(60));
  console.log('🚀 School ERP Backend Server');
  console.log('='.repeat(60));
  console.log(`📡 Server Status: RUNNING`);
  console.log(`🔌 Port: ${PORT}`);
  console.log(`🌐 API URL: http://localhost:${PORT}`);
  console.log(`💚 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`\n🏥 Health Check Endpoints:`);
  console.log(`   - http://localhost:${PORT}/health`);
  console.log(`   - http://localhost:${PORT}/api/health`);
  console.log(`\n🔐 CORS Allowed Origins:`);
  console.log(`   - http://localhost:3000`);
  console.log(`   - https://luhs.learninghub.ind.in`);
  console.log('='.repeat(60) + '\n');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  console.error(err.stack);
  // Optional: server.close(() => process.exit(1)); 
  // For production stability, we might log and keep running, or restart via PM2. 
  // For now, we log it heavily so the user sees it.
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  console.error(err.stack);
  // process.exit(1);
});