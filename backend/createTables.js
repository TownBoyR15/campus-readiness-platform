const dns = require("dns")
dns.setServers(["1.1.1.1", "8.8.8.8"])
require("dotenv").config({ path: require("path").join(__dirname, ".env") })

const pool = require('./db')

async function createTables() {
  const client = await pool.connect()
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'student',
        daily_message_count INTEGER DEFAULT 0,
        last_message_reset TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS questions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        question TEXT NOT NULL,
        options TEXT[] NOT NULL,
        answer VARCHAR(255) NOT NULL,
        category VARCHAR(50) DEFAULT 'aptitude',
        difficulty INTEGER DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS scores (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        score INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        time_taken INTEGER DEFAULT 0,
        attempted_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS chat_sessions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        message TEXT NOT NULL,
        ai_reply TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS admins (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'faculty',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `)
    console.log('All tables created successfully ✅')

    // Create default admins
    const bcrypt = require('bcryptjs')
    const hash = await bcrypt.hash('admin123', 10)

    await client.query(`
      INSERT INTO admins (name, email, password, role)
      VALUES
        ('TnP Coordinator', 'admin@mgmu.ac.in', $1, 'tnp'),
        ('HOD', 'hod@mgmu.ac.in', $1, 'hod'),
        ('Faculty Member', 'faculty@mgmu.ac.in', $1, 'faculty')
      ON CONFLICT (email) DO NOTHING
    `, [hash])

    console.log('Default admins created ✅')
    console.log('')
    console.log('=== ADMIN LOGIN CREDENTIALS ===')
    console.log('TnP:     admin@mgmu.ac.in   → admin123')
    console.log('HOD:     hod@mgmu.ac.in     → admin123')
    console.log('Faculty: faculty@mgmu.ac.in → admin123')

  } catch (err) {
    console.log('Error:', err.message)
  } finally {
    client.release()
    pool.end()
  }
}

createTables()