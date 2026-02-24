import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Database connection - UPDATE THE PASSWORD HERE
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'ft_db',
    password: 'adithaaron',  // UPDATE THIS TO YOUR ACTUAL POSTGRESQL PASSWORD
    port: 5432,
});

async function setupDatabase() {
    console.log('🔄 Starting database setup...\n');

    try {
        // Test connection
        console.log('1️⃣ Testing database connection...');
        const testResult = await pool.query('SELECT NOW()');
        console.log('✅ Connected to database successfully!');
        console.log(`   Current time: ${testResult.rows[0].now}\n`);

        // Read and execute init.sql
        console.log('2️⃣ Reading init.sql file...');
        const sqlPath = path.join(__dirname, 'database', 'init.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        console.log('✅ SQL file loaded\n');

        console.log('3️⃣ Creating tables and inserting data...');
        await pool.query(sql);
        console.log('✅ Database schema created successfully!\n');

        // Verify setup
        console.log('4️⃣ Verifying database setup...\n');

        const tables = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name
        `);

        console.log('📊 Tables created:');
        tables.rows.forEach(row => console.log(`   - ${row.table_name}`));
        console.log('');

        // Count records
        const counts = await pool.query(`
            SELECT 'users' as table_name, COUNT(*) as count FROM users
            UNION ALL
            SELECT 'produce', COUNT(*) FROM produce
            UNION ALL
            SELECT 'listings', COUNT(*) FROM listings
            UNION ALL
            SELECT 'orders', COUNT(*) FROM orders
            UNION ALL
            SELECT 'warehouses', COUNT(*) FROM warehouses
        `);

        console.log('📈 Data inserted:');
        counts.rows.forEach(row => {
            console.log(`   - ${row.table_name}: ${row.count} records`);
        });
        console.log('');

        // Show test users
        const users = await pool.query('SELECT id, name, role, base_location FROM users ORDER BY id');
        console.log('👥 Test Users (for login):');
        users.rows.forEach(user => {
            console.log(`   ID ${user.id}: ${user.name} (${user.role}) - ${user.base_location}`);
        });
        console.log('');

        console.log('✅ DATABASE SETUP COMPLETE!\n');
        console.log('🎉 You can now login with:');
        console.log('   - User ID: 4 (Farmer)');
        console.log('   - User ID: 2 (Buyer)');
        console.log('   - User ID: 3 (Warehouse Owner)\n');

    } catch (error) {
        console.error('❌ Error setting up database:');
        console.error(error.message);
        console.error('\n💡 Common fixes:');
        console.error('   1. Update the password in this file (line 11)');
        console.error('   2. Make sure PostgreSQL is running');
        console.error('   3. Verify database "ft_db" exists\n');
    } finally {
        await pool.end();
    }
}

setupDatabase();
