const pool = require('../config/database');

const addAuthTables = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        token VARCHAR(255) UNIQUE NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Authentication tables created successfully!');
  } catch (error) {
    console.error('Error creating auth tables:', error);
  }
};

const addDefaultAdmin = async () => {
  const bcrypt = require('bcryptjs');
  
  try {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await pool.query(`
      INSERT INTO users (username, email, password_hash, role)
      VALUES ('admin', 'admin@ai-crm.com', $1, 'admin')
      ON CONFLICT (username) DO NOTHING;
    `, [hashedPassword]);

    console.log('Default admin user created (username: admin, password: admin123)');
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
};

const initAuth = async () => {
  await addAuthTables();
  await addDefaultAdmin();
  process.exit(0);
};

if (require.main === module) {
  initAuth();
}

module.exports = { addAuthTables, addDefaultAdmin };