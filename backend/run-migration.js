// Migration Runner Script
// Run this file to execute the add_application_id_to_students.sql migration

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function runMigration() {
    let connection;

    try {
        // Create database connection
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'school_erp',
            multipleStatements: true
        });

        console.log('📦 Connected to database');

        // Read migration file
        const migrationPath = path.join(__dirname, 'migrations', 'add_application_id_to_students.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');

        console.log('🔄 Executing migration: add_application_id_to_students.sql');

        // Execute migration
        await connection.query(sql);

        console.log('✅ Migration completed successfully!');
        console.log('   - Added application_id column to students table');
        console.log('   - Created foreign key constraint');
        console.log('   - Created index for performance');
        console.log('   - Backfilled existing records');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        console.error('Error details:', error);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Database connection closed');
        }
    }
}

// Run the migration
runMigration();
