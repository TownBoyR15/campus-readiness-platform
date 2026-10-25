const pool = require("./db");
const bcrypt = require("bcryptjs");

async function setup() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'faculty',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    const hash = await bcrypt.hash("admin123", 10);

    await pool.query(
      `INSERT INTO admins (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      ["Admin User", "admin@mgmu.ac.in", hash, "tnp"]
    );

    console.log("✅ Admin table created and default admin added!");
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

setup();