const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'ai_crm_test',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'test123',
});

module.exports = pool;